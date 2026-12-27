// Pega um elemento da página pelo id
const $ = (id) => document.getElementById(id);

// ----- Dados salvos no navegador -----
function carregar(chave, padrao) {
  try {
    return JSON.parse(localStorage.getItem(chave)) ?? padrao;
  } catch {
    return padrao;
  }
}

function guardar(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    alert("Não foi possível salvar. O armazenamento pode estar cheio.");
    return false;
  }
}

let livros = carregar("livros", []);
const metas = carregar("metas", {}); // ex.: { "2027": 12 }
// Converte os nomes antigos de situação, para não perder livros já salvos
const antigos = { "Quero ler": "Pendente", "Lendo": "Em andamento", "Lido": "Concluído" };
livros.forEach((l) => (l.situacao = antigos[l.situacao] ?? l.situacao));

// Classe CSS (cor) de cada situação
const cores = { "Pendente": "pendente", "Em andamento": "andamento", "Concluído": "concluido" };

let nota = 0;
let soSagas = false; // mostra apenas os livros de saga
let filtro = "Todos"; // muda ao clicar em uma etiqueta
let editando = null; // id do livro em edição

// Data de hoje no formato AAAA-MM-DD (horário local)
const hoje = () => new Date().toLocaleDateString("sv-SE");

// ----- Estrelas -----
function desenharEstrelas() {
  $("estrelas").innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = i <= nota ? "★" : "☆";
    botao.ariaLabel = `${i} estrela(s)`;
    botao.onclick = () => {
      nota = nota === i ? 0 : i; // clicar de novo zera
      desenharEstrelas();
    };
    $("estrelas").appendChild(botao);
  }
}

// ----- Meta do ano -----
function atualizarMeta() {
  const ano = $("ano").value;
  const meta = metas[ano] || 0;
  const lidos = livros.filter((l) => l.situacao === "Concluído" && l.data.startsWith(ano)).length;

  $("meta").value = meta || "";
  $("progresso").max = meta || 1;
  $("progresso").value = meta ? Math.min(lidos, meta) : 0;
  $("textoMeta").textContent = meta
    ? `${lidos} de ${meta} livros lidos em ${ano}`
    : `${lidos} livro(s) lido(s) em ${ano}. Defina sua meta acima.`;
}

// Reduz a imagem da capa para ocupar pouco espaço
function reduzirImagem(arquivo) {
  return new Promise((resolver, rejeitar) => {
    const img = new Image();
    img.onload = () => {
      const tela = document.createElement("canvas");
      tela.width = 200;
      tela.height = Math.round((img.height * 200) / img.width);
      tela.getContext("2d").drawImage(img, 0, 0, tela.width, tela.height);
      URL.revokeObjectURL(img.src);
      resolver(tela.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = rejeitar;
    img.src = URL.createObjectURL(arquivo);
  });
}

// ----- Estante -----
function criar(tag, texto, classe = "") {
  const el = document.createElement(tag);
  el.textContent = texto;
  el.className = classe;
  return el;
}

// Cria o cartão de um livro
function criarCartao(livro) {
  const item = criar("article", "", `livro ${cores[livro.situacao]}`);
  const capa = livro.capa ? criar("img", "") : criar("span", "Sem capa", "sem-capa");
  if (livro.capa) {
    capa.src = livro.capa;
    capa.alt = `Capa de ${livro.titulo}`;
  }

  const topo = criar("div", "", "topo");
  topo.append(
    criar("h3", livro.titulo),
    criar("span", livro.autor),
    criar("span", livro.situacao, "selo"),
    criar("span", livro.formato),
    criar("span", "★".repeat(livro.nota) + "☆".repeat(5 - livro.nota), "nota")
  );
  if (livro.volume) topo.append(criar("span", `Volume ${livro.volume}`));

  const resenha = criar("p", livro.resenha, "resenha");
  const lerMais = criar("button", "Ler mais", "ler-mais");
  lerMais.hidden = true;
  lerMais.onclick = () => {
    const aberta = resenha.classList.toggle("aberta");
    lerMais.textContent = aberta ? "Ler menos" : "Ler mais";
  };

  const editar = criar("button", "Editar");
  const excluir = criar("button", "Excluir");
  editar.onclick = () => editarLivro(livro);
  excluir.onclick = () => excluirLivro(livro);

  const info = criar("div", "", "info");
  info.append(topo, resenha, lerMais, editar, " ", excluir);
  item.append(capa, info);
  return item;
}

// Mostra "Ler mais" só quando a resenha passa de 3 linhas
function ajustarLerMais() {
  document.querySelectorAll(".resenha:not(.aberta)").forEach((r) => {
    r.nextElementSibling.hidden = r.scrollHeight <= r.clientHeight + 1;
  });
}
window.onresize = ajustarLerMais;

// Etiquetas com contagem, que também filtram a estante
function desenharResumo() {
  $("resumo").innerHTML = "";
  Object.entries(cores).forEach(([situacao, cor]) => {
    const total = livros.filter((l) => l.situacao === situacao).length;
    const botao = criar("button", `${situacao}: ${total}`, `selo ${cor}`);
    botao.type = "button";
    botao.ariaPressed = filtro === situacao;
    botao.onclick = () => {
      filtro = filtro === situacao ? "Todos" : situacao; // clicar de novo mostra todos
      desenharEstante();
    };
    $("resumo").append(botao);
  });
  const sagas = livros.filter((l) => l.serie).length;
  const botaoSagas = criar("button", `📚 Só sagas: ${sagas}`, "selo sagas");
  botaoSagas.type = "button";
  botaoSagas.ariaPressed = soSagas;
  botaoSagas.onclick = () => {
    soSagas = !soSagas;
    desenharEstante();
  };
  $("resumo").append(botaoSagas);

  $("dica").textContent = filtro === "Todos" && !soSagas
    ? "Clique em uma etiqueta para filtrar."
    : "Clique na etiqueta marcada para desmarcar.";
}

function desenharEstante() {
  desenharResumo();
  const lista = livros.filter(
    (l) => (filtro === "Todos" || l.situacao === filtro) && (!soSagas || l.serie)
  );
  $("estante").innerHTML = "";
  if (!lista.length) $("estante").append(criar("p", "Nenhum livro aqui ainda."));

  // Agrupa por saga (sem diferenciar maiúsculas de minúsculas)
  const grupos = new Map();
  lista.forEach((l) => {
    const chave = (l.serie || "").toLowerCase();
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(l);
  });

  // Sagas em ordem alfabética; livros sem saga por último
  const chaves = [...grupos.keys()].sort((a, b) => (!a) - (!b) || a.localeCompare(b));
  chaves.forEach((chave) => {
    const grupo = grupos.get(chave).sort((a, b) => chave ? (a.volume || 999) - (b.volume || 999) : 0);
    const bloco = criar("div", "", chave ? "bloco saga" : "bloco");
    if (chave) bloco.append(criar("h3", `📚 ${grupo[0].serie} (${grupo.length})`, "grupo"));
    else if (chaves.length > 1) bloco.append(criar("h3", "Outros livros", "grupo"));
    grupo.forEach((l) => bloco.append(criarCartao(l)));
    $("estante").append(bloco);
  });

  // Sugestões de sagas já cadastradas
  $("series").innerHTML = "";
  new Set(livros.map((l) => l.serie).filter(Boolean)).forEach((nome) => {
    const opcao = document.createElement("option");
    opcao.value = nome;
    $("series").append(opcao);
  });

  atualizarMeta();
  ajustarLerMais();
}

// ----- Abas -----
function abrirAba(nome) {
  document.querySelectorAll(".aba").forEach((aba) => (aba.hidden = aba.id !== nome));
  document.querySelectorAll("nav button").forEach((b) => b.classList.toggle("ativa", b.dataset.aba === nome));
  ajustarLerMais(); // só dá para medir com a aba visível
}
document.querySelectorAll("nav button").forEach((b) => (b.onclick = () => abrirAba(b.dataset.aba)));

// ----- Prévia da capa -----
function mostrarCapa(endereco) {
  $("previa").hidden = !endereco;
  $("semPrevia").hidden = !!endereco;
  if (endereco) $("previa").src = endereco;
  else $("previa").removeAttribute("src");
}
$("capa").onchange = () => {
  const arquivo = $("capa").files[0];
  mostrarCapa(arquivo ? URL.createObjectURL(arquivo) : "");
};

// ----- Adicionar, editar e excluir -----
const campos = ["titulo", "autor", "serie", "volume", "formato", "situacao", "data", "resenha"];

function limparForm() {
  $("form").reset();
  nota = 0;
  editando = null;
  $("tituloForm").textContent = "Adicionar livro";
  $("cancelar").hidden = true;
  mostrarCapa("");
  desenharEstrelas();
}

function editarLivro(livro) {
  limparForm();
  editando = livro.id;
  campos.forEach((c) => ($(c).value = livro[c] ?? ""));
  nota = livro.nota;
  mostrarCapa(livro.capa);
  desenharEstrelas();
  $("tituloForm").textContent = "Editar livro";
  $("cancelar").hidden = false;
  abrirAba("adicionar");
  window.scrollTo(0, 0);
}

function excluirLivro(livro) {
  if (!confirm(`Excluir "${livro.titulo}"?`)) return;
  const novos = livros.filter((l) => l.id !== livro.id);
  if (!guardar("livros", novos)) return;
  livros = novos;
  if (editando === livro.id) limparForm();
  desenharEstante();
}

$("form").onsubmit = async (evento) => {
  evento.preventDefault();
  const antigo = livros.find((l) => l.id === editando);
  const livro = { id: editando ?? Date.now(), nota, capa: antigo?.capa ?? "" };
  campos.forEach((c) => (livro[c] = $(c).value.trim()));

  if (livro.situacao === "Concluído" && !livro.data) livro.data = hoje();

  const arquivo = $("capa").files[0];
  if (arquivo) {
    try {
      livro.capa = await reduzirImagem(arquivo);
    } catch {
      alert("Não consegui abrir essa imagem. Tente um JPG ou PNG.");
      return;
    }
  }

  const novos = antigo
    ? livros.map((l) => (l.id === editando ? livro : l))
    : [livro, ...livros];
  if (!guardar("livros", novos)) return;
  livros = novos;
  limparForm();
  desenharEstante();
  abrirAba("biblioteca");
};

$("cancelar").onclick = () => {
  limparForm();
  abrirAba("biblioteca");
};
$("ano").onchange = atualizarMeta;
$("meta").onchange = () => {
  metas[$("ano").value] = Number($("meta").value);
  guardar("metas", metas);
  atualizarMeta();
};

// ----- Início -----
$("ano").value = new Date().getFullYear();
desenharEstrelas();
desenharEstante();
abrirAba("biblioteca");
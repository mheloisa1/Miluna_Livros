# 🌙 miluna books

Um site simples e fofo para acompanhar leituras, registrar opiniões e organizar a estante, em tons de roxo e lilás.

## ✨ Funcionalidades

- Cadastro, edição e exclusão de livros, com título, autor e imagem da capa
- Formato de leitura: físico ou Kindle
- Avaliação de 1 a 5 estrelas e espaço para resenha, com a opção “Ler mais”
- Situação de cada livro, identificada por cor:
  - 💜 Pendente (lilás)
  - 💛 Em andamento (amarelo)
  - 💚 Concluído (verde)
- Filtro por situação ao clicar nas etiquetas
- Agrupamento por saga, em ordem de volume, com o filtro “Só sagas”
- Meta anual de leitura com barra de progresso

## 🛠️ Tecnologias

- HTML5
- CSS3
- JavaScript puro, sem bibliotecas

## 📁 Estrutura

```
├── index.html   # estrutura das páginas
├── style.css    # cores, layout e animações
├── script.js    # funcionamento do site
└── README.md
```

## 🚀 Como usar

1. Baixe ou clone o repositório.
2. Abra o arquivo `index.html` no navegador. Não é preciso instalar nada.
3. Na aba **Adicionar livro**, preencha os dados e clique em **Salvar livro**.
4. Na aba **Biblioteca**, defina sua meta e acompanhe a estante.

## 📝 Observações

- Os dados ficam no `localStorage`, ou seja, apenas no navegador usado. Limpar os dados de navegação apaga os livros.
- A meta conta os livros concluídos cuja data em **Terminei em** é do ano escolhido. Se a data ficar vazia, o site usa o dia em que o livro foi salvo.
- Para agrupar uma saga, use o mesmo nome no campo **Saga ou série** em todos os volumes.

## 👩‍💻 Autora

Maria Heloisa Vieira, desenvolvedora front-end

- GitHub: [mheloisa1](https://github.com/mheloisa1)
- LinkedIn: [Maria Heloisa](https://www.linkedin.com/in/maria-heloisa-5546b7261)
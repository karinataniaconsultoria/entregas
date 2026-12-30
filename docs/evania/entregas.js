// Entregas da Evânia. Para incluir uma nova, copie um bloco { ... } e troque os textos e o link.
// Refez uma entrega depois de um pedido de ajuste? Aumente "versao": a aprovação dela volta a ficar em aberto.
window.ENTREGAS = {
  id: "evania",
  cliente: "Evânia",
  foto: "img/evania.webp",

  informativas: [
    {
      titulo: "Benchmark",
      texto: "O que está funcionando para concorrentes e influenciadores do seu tema, com ideias e orientações para o seu conteúdo.",
      link: "benchmark/index.html",
      botao: "Abrir o benchmark",
      imagem: "img/benchmark.jpg"
    }
  ],

  aprovacao: [
    {
      titulo: "Formulário do Power Reset 21",
      texto: "São duas versões do mesmo formulário. As perguntas são iguais, só o visual muda.",
      itens: [
        { id: "formulario-sofa", versao: 1, titulo: "Versão sofá", link: "https://poweracademy-evania.netlify.app/sofa", botao: "Abrir a versão sofá", imagem: "img/formulario-sofa.jpg" },
        { id: "formulario-relogio", versao: 1, titulo: "Versão relógio", link: "https://poweracademy-evania.netlify.app/relogio", botao: "Abrir a versão relógio", imagem: "img/formulario-relogio.jpg" }
      ]
    }
    // Próximas (tirar as barras quando ficarem prontas):
    // ,{ titulo: "Página de captação", texto: "", itens: [
    //   { id: "pagina-captacao", versao: 1, titulo: "Página de captação", link: "", botao: "Abrir a página", imagem: "img/pagina-captacao.jpg" } ] }
    // ,{ titulo: "Página de vendas", texto: "", itens: [
    //   { id: "pagina-vendas", versao: 1, titulo: "Página de vendas", link: "", botao: "Abrir a página", imagem: "img/pagina-vendas.jpg" } ] }
  ]
};

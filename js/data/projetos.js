/*
 * Dados dos projetos. A seção "Projetos" é montada a partir desta lista
 * (veja js/modules/projetos.js), então para adicionar, tirar ou reordenar
 * um projeto basta mexer aqui.
 *
 * Campos:
 *   titulo      nome do projeto
 *   resumo      texto que aparece abaixo do título (ex.: "2026 · App mobile")
 *   noAr        true = mostra a etiqueta "Cliente real" e a bolinha verde "No ar"
 *   desenho     forma pontilhada da coluna da esquerda (veja js/modules/desenhos.js)
 *   descricao   primeiro parágrafo
 *   detalhes    segundo parágrafo (opcional)
 *   tecnologias nomes que aparecem com ícone (os nomes batem com js/data/icones.js)
 *   imagem      print do site ou capa do vídeo (aparece antes de o vídeo
 *               carregar e no lugar dele se der erro)
 *   videoSite   gravação do site (quadro 16:9, usa imagem como capa) -> use para sites
 *   video       vídeo-demo do app + mascara (PNG que recorta o celular) -> use para apps
 *   site        link "Ver site" (opcional)
 *   github      link "Código no GitHub" (opcional)
 */
export const projetos = [
  {
    titulo: 'Cavic Bordados',
    resumo: 'No ar · 2026 · Site institucional',
    noAr: true,
    desenho: 'bastidor',
    descricao:
      'Novo site de uma loja de bordados de Americana/SP, no mercado desde 1997, que substituiu uma versão antiga invadida por spam.',
    detalhes:
      'Desenvolvi o site, migrei domínio e e-mail da loja e configurei a hospedagem no Cloudflare Pages com deploy automático pelo GitHub. Reforcei a segurança com cabeçalhos CSP e HSTS e trabalhei o SEO local com dados estruturados, sitemap e Google Search Console.',
    tecnologias: ['HTML5', 'CSS3', 'JavaScript', 'Cloudflare', 'SEO local', 'CSP e HSTS'],
    imagem: 'assets/img/cavic-poster.jpg',
    videoSite: 'assets/vid/cavic.mp4',
    site: 'https://cavicbordados.com.br/',
  },
  {
    titulo: 'MesclaInvest',
    resumo: '2026 · App mobile',
    desenho: 'grafico',
    descricao:
      'App de investimento simulado em startups universitárias do ecossistema Mescla, com carteira e gráficos de desempenho.',
    detalhes:
      'Fui responsável pelo front-end do app em Flutter: desenvolvi as telas de login e cadastro, com autenticação pelo Firebase Auth e registro do usuário no Cloud Firestore, a área de perguntas e respostas entre investidores e startups, atualizada em tempo real, o mercado de negociação com a criação de ordens de compra e venda e a tela inicial, com a carteira e o gráfico de desempenho dos tokens.',
    tecnologias: ['Flutter', 'Firebase', 'Node.js', 'TypeScript', 'Firebase Functions', 'fl_chart'],
    imagem: 'assets/img/mesclainvest-poster.jpg',
    video: 'assets/vid/mesclainvest.mp4',
    mascara: 'assets/img/mascara-mesclainvest.png',
    github: 'https://github.com/vinivirgolino/MesclaInvest',
  },
  {
    titulo: 'ClimAlerta',
    resumo: '2026 · App mobile e API',
    desenho: 'nuvem',
    descricao:
      'Alertas climáticos hiperlocais para pequenos produtores rurais, com dados do Open-Meteo, modo offline, alertas por voz e notificações push.',
    detalhes:
      'Fui responsável pelo cadastro da propriedade, com localização por GPS ou marcada no mapa, com busca de endereço e visão de satélite, e pelo modo offline, que guarda os alertas e a conta no aparelho para o app abrir sem internet. Também criei as regras de validação do banco no MongoDB, publiquei o banco no Atlas e o back-end no Render com Docker e escrevi os testes JUnit do servidor Java.',
    tecnologias: ['Flutter', 'Node.js', 'Express 5', 'MongoDB', 'Java 21'],
    imagem: 'assets/img/climalerta-poster.jpg',
    video: 'assets/vid/climalerta.mp4',
    mascara: 'assets/img/mascara-climalerta.png',
    github: 'https://github.com/vinivirgolino/ClimAlerta',
  },
];

/*
 * Alguns nomes mostrados não têm ícone próprio no Simple Icons;
 * aqui dizemos qual ícone usar no lugar (ex.: "Express 5" usa o do "Express").
 */
export const apelidosDeIcone = {
  'Express 5': 'Express',
  'Java 21': 'Java',
  'Firebase Functions': 'Firebase',
};

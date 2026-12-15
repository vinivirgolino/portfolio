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
 *   imagem      print do site (preenche o quadro)        -> use para sites
 *   videoSite   gravação do site (quadro 16:9, usa imagem como capa)
 *   video       vídeo-demo do app + mascara (PNG que recorta o celular) -> use para apps
 *   site        link "Ver site" (opcional)
 *   github      link "Código no GitHub"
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
    github: 'https://github.com/vinivirgolino/cavic-bordados',
  },
  {
    titulo: 'MesclaInvest',
    resumo: '2026 · App mobile',
    desenho: 'grafico',
    descricao:
      'App de investimento simulado em startups universitárias do ecossistema Mescla, com carteira e gráficos de desempenho.',
    tecnologias: ['Flutter', 'Firebase', 'Node.js', 'TypeScript', 'Firebase Functions', 'fl_chart'],
    video: 'assets/vid/mesclainvest.mp4',
    mascara: 'assets/img/mascara-mesclainvest.png',
    github: 'https://github.com/vinivirgolino/MesclaInvest',
  },
  {
    titulo: 'ClimAlerta',
    resumo: '2026 · App mobile e API',
    desenho: 'nuvem',
    descricao:
      'Alertas climáticos hiperlocais para pequenos produtores rurais, com dados do Open-Meteo, modo offline por SMS, alertas por voz e notificações push.',
    tecnologias: ['Flutter', 'Node.js', 'Express 5', 'MongoDB', 'Java 21'],
    video: 'assets/vid/climalerta.mp4',
    mascara: 'assets/img/mascara-climalerta.png',
    github: 'https://github.com/vinivirgolino/ClimAlerta',
  },
  {
    titulo: 'NotaDez',
    resumo: '2025 · Sistema web',
    desenho: 'planilha',
    descricao:
      'Sistema web full-stack de gestão de notas, com importação e exportação de planilhas CSV.',
    tecnologias: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'Node.js', 'Express 5', 'PostgreSQL'],
    imagem: 'assets/img/notadez.jpg',
    github: 'https://github.com/vinivirgolino/NotaDez',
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

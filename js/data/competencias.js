/*
 * Dados da seção "Competências".
 *
 * faixa1 e faixa2: as duas linhas do marquee (andam em sentidos opostos).
 * grupos: a lista completa que abre abaixo das faixas ("Lista completa").
 *
 * Os nomes com ícone precisam existir em js/data/icones.js;
 * os que não existem lá (Scrum, Kanban...) aparecem só com o texto.
 */
export const faixa1 = [
  'HTML5',
  'CSS3',
  'JavaScript',
  'TypeScript',
  'Flutter',
  'Dart',
  'Node.js',
  'Express',
  'Python',
  'C',
  'Java',
];

export const faixa2 = [
  'MySQL',
  'MongoDB',
  'PostgreSQL',
  'Firebase',
  'Git',
  'GitHub',
  'Scrum',
  'Kanban',
  'GitHub Projects',
];

export const grupos = [
  {
    nome: 'Linguagens',
    itens: ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'Dart', 'Python', 'C', 'Java'],
  },
  {
    nome: 'Frameworks e back-end',
    itens: ['Flutter', 'Node.js', 'Express'],
  },
  {
    nome: 'Bancos de dados e nuvem',
    itens: ['MySQL', 'MongoDB', 'PostgreSQL', 'Firebase'],
  },
  {
    nome: 'Ferramentas e métodos',
    itens: ['Git', 'GitHub', 'GitHub Projects', 'Scrum', 'Kanban'],
  },
];

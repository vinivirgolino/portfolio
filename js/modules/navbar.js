/*
 * Menu (a pílula flutuante):
 * - descobre qual seção está na tela e desliza o destaque até o link dela;
 * - no computador, quando o nome do início sai da tela, a pílula vai para
 *   a lateral direita, fica vertical e troca os nomes por ícones.
 */
import { $, $$, menosMovimento } from './util.js';

const menu = $('.menu');
const links = $$('.menu a');
const destaque = $('.menu-destaque');
const secoes = ['topo', 'sobre', 'projetos', 'competencias', 'contato'].map((id) =>
  document.getElementById(id),
);
const computador = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');

const LINHA_ATIVA = 0.35; // fração da altura da tela que decide a seção ativa
const FOLGA_FIM = 4; // px de tolerância para considerar o fim da página
const MARGEM_LINK = 40; // px à esquerda do link ativo quando o menu rola
const DURACAO_TROCA = 600; // ms da animação entre pílula e barra lateral
const VOLTA_CONTEUDO = 330; // ms até os links reaparecerem, na metade da troca
const FOLGA_TROCA = 50; // ms a mais para a transição terminar antes da limpeza
const CURVA_TROCA = 'cubic-bezier(.65, 0, .35, 1)';

let ativa = ''; // id da seção ativa
let lateral = false; // true quando o menu está em pé, na lateral
let fimDaTroca; // relógio que limpa os estilos no fim da animação

/** Move o destaque para cima do link ativo (serve para o menu deitado e em pé). */
function moverDestaque() {
  const link = $('.menu a.ativo');
  if (!link) {
    return;
  }
  destaque.style.left = `${link.offsetLeft}px`;
  destaque.style.top = `${link.offsetTop}px`;
  destaque.style.width = `${link.offsetWidth}px`;
  destaque.style.height = `${link.offsetHeight}px`;
  // No celular o menu pode rolar para os lados: mostra o link ativo.
  if (menu.scrollWidth > menu.clientWidth) {
    menu.scrollTo({ left: link.offsetLeft - MARGEM_LINK, behavior: 'smooth' });
  }
}

/**
 * Descobre a seção ativa e marca o link dela no menu. A ativa é a última
 * cujo topo já passou de LINHA_ATIVA.
 */
function verificarSecao() {
  let atual = 'topo';
  for (const secao of secoes) {
    if (secao.getBoundingClientRect().top <= innerHeight * LINHA_ATIVA) {
      atual = secao.id;
    }
  }
  // No fim da página o Contato pode não chegar a 35%: força ele.
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - FOLGA_FIM) {
    atual = 'contato';
  }

  links.forEach((link) =>
    link.classList.toggle('ativo', link.getAttribute('href') === `#${atual}`),
  );
  if (atual !== ativa) {
    ativa = atual;
    moverDestaque();
  }
}

/**
 * Converte uma caixa para o formato aceito por element.style.
 * @param {DOMRect} caixa
 * @returns {{left: string, top: string, width: string, height: string}} valores em px
 */
const medidas = (caixa) => ({
  left: `${caixa.left}px`,
  top: `${caixa.top}px`,
  width: `${caixa.width}px`,
  height: `${caixa.height}px`,
});

/**
 * Anima posição e tamanho do menu entre duas caixas.
 * @param {DOMRect} antes caixa no formato antigo
 * @param {DOMRect} depois caixa no formato novo
 */
function animarTroca(antes, depois) {
  // começa exatamente onde estava...
  menu.classList.add('transformando');
  Object.assign(menu.style, {
    transition: 'none',
    translate: 'none',
    right: 'auto',
    ...medidas(antes),
  });
  menu.offsetWidth; // força o navegador a aplicar o ponto de partida

  // ...e desliza até o lugar novo
  menu.style.transition = ['left', 'top', 'width', 'height', 'border-radius']
    .map((propriedade) => `${propriedade} ${DURACAO_TROCA}ms ${CURVA_TROCA}`)
    .join(',');
  Object.assign(menu.style, medidas(depois));

  setTimeout(() => menu.classList.remove('transformando'), VOLTA_CONTEUDO);
  fimDaTroca = setTimeout(() => {
    menu.style.cssText = '';
    moverDestaque();
  }, DURACAO_TROCA + FOLGA_TROCA);
}

/**
 * Troca entre pílula no topo e barra lateral. Não faz nada se o menu já
 * estiver no formato pedido.
 * @param {boolean} paraLateral true = barra lateral, false = pílula
 */
function trocarFormato(paraLateral) {
  if (paraLateral === lateral) {
    return;
  }
  lateral = paraLateral;
  clearTimeout(fimDaTroca);

  const antes = menu.getBoundingClientRect();
  menu.style.cssText = '';
  menu.classList.toggle('lateral', lateral);
  const depois = menu.getBoundingClientRect();
  moverDestaque();
  if (!menosMovimento) {
    animarTroca(antes, depois);
  }
}

/** No computador, leva o menu para a lateral quando o nome do início some da tela. */
function verificarFormato() {
  const nomeSaiuDaTela = $('.inicio h1').getBoundingClientRect().bottom < 0;
  trocarFormato(computador.matches && nomeSaiuDaTela);
}

/** Liga o menu: destaque da seção ativa e troca de formato ao rolar. */
export function iniciarNavbar() {
  addEventListener(
    'scroll',
    () => {
      verificarSecao();
      verificarFormato();
    },
    { passive: true },
  );
  addEventListener('resize', () => {
    verificarFormato();
    moverDestaque();
  });
  computador.addEventListener('change', verificarFormato);
  document.fonts.ready.then(moverDestaque); // a largura dos links muda quando a fonte carrega
  verificarSecao();
  verificarFormato();
}

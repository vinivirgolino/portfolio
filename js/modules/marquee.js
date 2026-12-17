/*
 * Seção "Competências":
 *  - duas faixas de tecnologias que andam sem parar em sentidos opostos
 *    (lógica do Marquee do Spell UI, feita só com CSS + este JS);
 *  - botão "Lista completa", que mostra todas as tecnologias em grupos
 *    logo abaixo das faixas.
 */
import { faixa1, faixa2, grupos } from '../data/competencias.js';
import { $, iconeSvg, menosMovimento } from './util.js';

/* ---------- faixas ---------- */

/**
 * Monta o conteúdo de uma faixa, repetido 2x para a animação dar a volta sem
 * "pulo". A segunda cópia é só visual: leitores de tela leem a lista uma vez só.
 * @param {string[]} nomes tecnologias da faixa
 * @returns {string} HTML
 */
function itensDaFaixa(nomes) {
  const copia = (atributos) =>
    nomes
      .map((nome) => `<div class="faixa-item"${atributos}>${iconeSvg(nome)}${nome}</div>`)
      .join('');
  return copia('') + copia(' aria-hidden="true"');
}

/** Preenche as duas faixas com os dados de js/data/competencias.js. */
function montarFaixas() {
  $('#faixa-1').innerHTML = itensDaFaixa(faixa1);
  $('#faixa-2').innerHTML = itensDaFaixa(faixa2);
}

/*
 * Movimento das faixas feito em JS (um quadro por vez) em vez de animação CSS.
 * No Safari do iPhone a animação CSS de uma faixa larga deixava partes sem
 * desenhar: a faixa ficava parada ou em branco por vários segundos.
 * Movendo a cada quadro, o navegador desenha a faixa conforme ela anda.
 */
const DURACAO_VOLTA = 40; // segundos para andar metade da faixa
const SALTO_MAXIMO = 0.1; // segundos por quadro: evita pulo se a aba ficou parada
const MARGEM_VISIVEL = '200px 0px'; // começa a andar um pouco antes de aparecer

/**
 * Lê as faixas da página e mantém a medida delas atualizada.
 * @returns {{elemento: HTMLElement, invertida: boolean, metade: number}[]}
 *   metade = largura de uma cópia do conteúdo, em px
 */
function medirFaixas() {
  const faixas = [$('#faixa-1'), $('#faixa-2')].map((elemento) => ({
    elemento,
    invertida: elemento.classList.contains('invertida'),
    metade: 0,
  }));
  const medir = () => {
    faixas.forEach((faixa) => {
      faixa.metade = faixa.elemento.scrollWidth / 2;
    });
  };

  faixas.forEach((faixa) => faixa.elemento.classList.add('movida-por-js'));
  medir();
  addEventListener('resize', medir);
  document.fonts.ready.then(medir); // a largura muda quando a fonte carrega
  return faixas;
}

/**
 * Coloca as faixas na posição de um certo momento da animação.
 * @param {ReturnType<typeof medirFaixas>} faixas
 * @param {number} segundos tempo de animação acumulado
 */
function posicionarFaixas(faixas, segundos) {
  const fracao = (segundos % DURACAO_VOLTA) / DURACAO_VOLTA;
  for (const faixa of faixas) {
    const x = -faixa.metade * (faixa.invertida ? 1 - fracao : fracao);
    faixa.elemento.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
  }
}

/** Faz as faixas andarem enquanto a seção está na tela. */
function animarFaixas() {
  if (menosMovimento) {
    return;
  }
  const faixas = medirFaixas();
  let anterior = 0; // momento do último quadro, em ms (0 = estava parada)
  let segundos = 0; // tempo de animação acumulado
  let quadro = 0; // pedido do requestAnimationFrame, para poder cancelar

  const animarQuadro = (tempo) => {
    if (anterior) {
      segundos += Math.min((tempo - anterior) / 1000, SALTO_MAXIMO);
    }
    anterior = tempo;
    posicionarFaixas(faixas, segundos);
    quadro = requestAnimationFrame(animarQuadro);
  };

  posicionarFaixas(faixas, segundos); // posição certa antes mesmo de aparecer
  new IntersectionObserver(
    ([entrada]) => {
      cancelAnimationFrame(quadro);
      if (entrada.isIntersecting) {
        anterior = 0;
        quadro = requestAnimationFrame(animarQuadro);
      }
    },
    { rootMargin: MARGEM_VISIVEL },
  ).observe($('#competencias'));
}

/* ---------- lista completa ---------- */

const TEXTO_FECHADA = 'Lista completa';
const TEXTO_ABERTA = 'Ver menos';

/**
 * Monta um grupo da lista completa.
 * @param {{nome: string, itens: string[]}} grupo
 * @returns {string} HTML
 */
function htmlDoGrupo(grupo) {
  const itens = grupo.itens.map((item) => `<li>${item}</li>`).join('');
  return `<div class="lista-grupo"><p>${grupo.nome}</p><ul>${itens}</ul></div>`;
}

/** Preenche a lista completa e liga o botão que mostra e esconde. */
function montarLista() {
  const botao = $('#botao-lista');
  const lista = $('#lista-competencias');
  lista.querySelector('.lista-grupos').innerHTML = grupos.map(htmlDoGrupo).join('');

  // A animação de abrir e fechar fica toda no CSS (.lista-competencias.aberta).
  botao.addEventListener('click', () => {
    const abrir = lista.classList.toggle('aberta');
    botao.setAttribute('aria-expanded', abrir);
    botao.querySelector('.texto-botao').textContent = abrir ? TEXTO_ABERTA : TEXTO_FECHADA;
  });
}

/** Monta e liga a seção "Competências" inteira. */
export function iniciarCompetencias() {
  montarFaixas();
  animarFaixas();
  montarLista();
}

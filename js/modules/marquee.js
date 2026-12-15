/*
 * Seção "Competências":
 *  - duas faixas de tecnologias que andam sem parar em sentidos opostos
 *    (lógica do Marquee do Spell UI, feita só com CSS + este JS);
 *  - pop-up "Ver mais" com a lista completa em grupos.
 */
import { faixa1, faixa2, grupos } from '../data/competencias.js';
import { $, iconeSvg } from './util.js';

/** HTML de uma faixa. Ela é repetida 2x para a animação dar a volta sem "pulo". */
function itensDaFaixa(nomes) {
  const html = nomes.map((n) => `<div class="mi">${iconeSvg(n)}${n}</div>`).join('');
  return html + html;
}

function montarFaixas() {
  $('#mq1').innerHTML = itensDaFaixa(faixa1);
  $('#mq2').innerHTML = itensDaFaixa(faixa2);
  // A segunda cópia é só visual: leitores de tela leem a lista uma vez só.
  // (a lista completa e acessível está no pop-up "Ver mais")
}

function montarPopup() {
  const botao = $('#vm');
  const pop = $('#sk-pop');

  pop.innerHTML = grupos
    .map((g) => `<div class="pg"><p>${g.nome}</p><ul>${g.itens.map((i) => `<li>${i}</li>`).join('')}</ul></div>`)
    .join('');

  const mostrar = (abrir) => {
    botao.setAttribute('aria-expanded', abrir);
    botao.textContent = abrir ? 'Fechar' : 'Ver mais';
    if (abrir) {
      pop.hidden = false;
      // espera um quadro para a transição de entrada funcionar
      requestAnimationFrame(() => pop.classList.add('open'));
    } else {
      pop.classList.remove('open');
      // esconde de vez depois que a animação de saída termina (350 ms)
      setTimeout(() => { if (!pop.classList.contains('open')) pop.hidden = true; }, 350);
    }
  };

  botao.addEventListener('click', (e) => {
    e.stopPropagation();
    mostrar(pop.hidden);
  });
  // Fecha ao clicar fora...
  document.addEventListener('click', (e) => {
    if (!pop.hidden && !pop.contains(e.target)) mostrar(false);
  });
  // ...ou ao apertar Esc.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !pop.hidden) {
      mostrar(false);
      botao.focus();
    }
  });
}

/*
 * Movimento das faixas feito em JS (um quadro por vez) em vez de animação CSS.
 * No Safari do iPhone a animação CSS de uma faixa larga deixava partes sem
 * desenhar: a faixa ficava parada ou em branco por vários segundos.
 * Movendo a cada quadro, o navegador desenha a faixa conforme ela anda.
 */
const DURACAO = 40; // segundos para andar metade da faixa (uma volta)

function animarFaixas() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const faixas = [$('#mq1'), $('#mq2')].map((el) => ({
    el,
    rev: el.classList.contains('rev'),
    metade: 0,
  }));
  faixas.forEach((f) => f.el.classList.add('js'));

  const medir = () => faixas.forEach((f) => { f.metade = f.el.scrollWidth / 2; });
  medir();
  addEventListener('resize', medir);
  if (document.fonts) document.fonts.ready.then(medir);

  let visivel = false;
  let anterior = 0;
  let andado = 0; // segundos de animação acumulados
  let quadro = 0;

  const passo = (t) => {
    if (anterior) andado += Math.min((t - anterior) / 1000, 0.1);
    anterior = t;
    const fracao = (andado % DURACAO) / DURACAO;
    for (const f of faixas) {
      const x = f.rev ? -f.metade * (1 - fracao) : -f.metade * fracao;
      f.el.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    }
    quadro = requestAnimationFrame(passo);
  };

  // Só anda quando a seção está na tela.
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !visivel) {
      visivel = true;
      anterior = 0;
      quadro = requestAnimationFrame(passo);
    } else if (!e.isIntersecting && visivel) {
      visivel = false;
      cancelAnimationFrame(quadro);
    }
  }, { rootMargin: '200px 0px' }).observe(faixas[0].el.parentElement.parentElement);

  // Posição inicial certa mesmo antes de aparecer.
  passo(0);
  cancelAnimationFrame(quadro);
  anterior = 0;
}

export function iniciarCompetencias() {
  montarFaixas();
  animarFaixas();
  montarPopup();
}

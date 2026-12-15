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

export function iniciarCompetencias() {
  montarFaixas();
  montarPopup();
}

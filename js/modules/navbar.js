/*
 * Menu (a pílula flutuante):
 * - descobre qual seção está na tela e desliza o destaque até o link dela;
 * - no computador, quando o nome do início sai da tela, a pílula vai para
 *   a lateral direita, fica vertical e troca os nomes por ícones.
 */
import { $, $$ } from './util.js';

const menu = $('.dock');
const links = $$('.dock a');
const destaque = $('.ind');
const secoes = ['topo', 'sobre', 'projetos', 'competencias', 'contato'].map((id) => document.getElementById(id));
const computador = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)');
const semAnimacao = matchMedia('(prefers-reduced-motion: reduce)').matches;
let ativa = '';
let lateral = false;
let fimMorph;

/** Move o destaque para cima do link ativo (serve para o menu deitado e em pé). */
function moverDestaque() {
  const link = $('.dock a.on');
  if (!link) return;
  destaque.style.left = `${link.offsetLeft}px`;
  destaque.style.top = `${link.offsetTop}px`;
  destaque.style.width = `${link.offsetWidth}px`;
  destaque.style.height = `${link.offsetHeight}px`;
  // No celular o menu pode rolar para os lados: mostra o link ativo.
  if (menu.scrollWidth > menu.clientWidth) {
    menu.scrollTo({ left: link.offsetLeft - 40, behavior: 'smooth' });
  }
}

/** A seção ativa é a última cujo topo já passou de 35% da altura da tela. */
function verificarSecao() {
  let atual = 'topo';
  for (const secao of secoes) {
    if (secao.getBoundingClientRect().top <= innerHeight * 0.35) atual = secao.id;
  }
  // No fim da página o Contato pode não chegar a 35%: força ele.
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) atual = 'contato';

  links.forEach((l) => l.classList.toggle('on', l.getAttribute('href') === `#${atual}`));
  if (atual !== ativa) {
    ativa = atual;
    moverDestaque();
  }
}

/**
 * Troca entre pílula no topo e barra lateral com animação:
 * mede a caixa antes e depois da troca e anima posição e tamanho entre as duas.
 */
function trocarFormato(paraLateral) {
  if (paraLateral === lateral) return;
  lateral = paraLateral;
  clearTimeout(fimMorph);

  const antes = menu.getBoundingClientRect();
  menu.style.cssText = '';
  menu.classList.toggle('side', lateral);
  const depois = menu.getBoundingClientRect();
  moverDestaque();
  if (semAnimacao) return;

  // começa exatamente onde estava...
  menu.classList.add('morphing');
  Object.assign(menu.style, {
    transition: 'none', translate: 'none', right: 'auto',
    left: `${antes.left}px`, top: `${antes.top}px`, width: `${antes.width}px`, height: `${antes.height}px`,
  });
  menu.offsetWidth; // força o navegador a aplicar o ponto de partida

  // ...e desliza até o lugar novo
  const curva = 'cubic-bezier(.65, 0, .35, 1)';
  menu.style.transition = ['left', 'top', 'width', 'height', 'border-radius'].map((p) => `${p} .6s ${curva}`).join(',');
  Object.assign(menu.style, {
    left: `${depois.left}px`, top: `${depois.top}px`, width: `${depois.width}px`, height: `${depois.height}px`,
  });

  setTimeout(() => menu.classList.remove('morphing'), 330); // o conteúdo volta na metade
  fimMorph = setTimeout(() => { menu.style.cssText = ''; moverDestaque(); }, 650);
}

/** No computador, vai para a lateral quando o nome do início some da tela. */
function verificarFormato() {
  if (!computador.matches) { trocarFormato(false); return; }
  const nome = $('.top h1');
  trocarFormato(nome.getBoundingClientRect().bottom < 0);
}

export function iniciarNavbar() {
  addEventListener('scroll', () => { verificarSecao(); verificarFormato(); }, { passive: true });
  addEventListener('resize', () => { verificarFormato(); moverDestaque(); });
  computador.addEventListener('change', verificarFormato);
  document.fonts.ready.then(moverDestaque); // a largura dos links muda quando a fonte carrega
  verificarSecao();
  verificarFormato();
}

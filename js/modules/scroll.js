/*
 * Tudo que acontece ao rolar a página:
 *  1. elementos com a classe .rv aparecem subindo e saindo do desfoque;
 *  2. rolagem suave com inércia na roda do mouse (só no computador);
 *  3. parallax leve nos desenhos pontilhados dos projetos.
 */
import { $$, menosMovimento, temMouse } from './util.js';

const ESPACO_DO_MENU = 96; // px: deixa a seção um pouco abaixo do menu fixo

/* ---------- 1. aparecer ao rolar ---------- */

function iniciarRevelar() {
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('on');
        observador.unobserve(e.target); // anima só uma vez
      }
    });
  }, { threshold: 0.12 });

  const itens = $$('.rv');
  itens.forEach((el, i) => {
    // No início os itens entram um depois do outro (efeito cascata).
    if (el.closest('.top')) el.style.transitionDelay = `${0.05 + i * 0.1}s`;
    observador.observe(el);
  });

  // Reserva: além do observador, confere na rolagem (no máximo uma vez por
  // quadro) quem já está na tela. Em alguns navegadores dentro de iframes o
  // observador avisa atrasado e a seção demorava a aparecer.
  let agendado = false;
  const conferir = () => {
    agendado = false;
    for (const el of itens) {
      if (el.classList.contains('on')) continue;
      const r = el.getBoundingClientRect();
      if (r.top < innerHeight * 0.92 && r.bottom > 0) el.classList.add('on');
    }
  };
  addEventListener('scroll', () => {
    if (!agendado) { agendado = true; requestAnimationFrame(conferir); }
  }, { passive: true });
}

/* ---------- 2. rolagem suave com inércia ---------- */

function iniciarRolagemSuave() {
  if (!temMouse || menosMovimento) return;

  let alvo = scrollY;  // para onde queremos ir
  let atual = scrollY; // onde estamos
  let rodando = false;

  const limite = () => document.documentElement.scrollHeight - innerHeight;

  // A cada quadro anda 8,5% do caminho que falta: começa rápido e freia.
  const passo = () => {
    atual += (alvo - atual) * 0.085;
    if (Math.abs(alvo - atual) < 0.5) {
      atual = alvo;
      rodando = false;
    }
    scrollTo(0, atual);
    if (rodando) requestAnimationFrame(passo);
  };
  const comecar = () => {
    if (!rodando) {
      rodando = true;
      requestAnimationFrame(passo);
    }
  };

  // Desliga o scroll-behavior:smooth do CSS para não brigar com este código.
  document.documentElement.classList.add('smooth');

  addEventListener('wheel', (e) => {
    // Ctrl + roda é zoom; dentro do pop-up deixa a rolagem normal.
    if (e.ctrlKey || e.target.closest('.pop')) return;
    e.preventDefault();
    if (!rodando) alvo = atual = scrollY;
    const delta = e.deltaY * (e.deltaMode === 1 ? 40 : 1); // deltaMode 1 = linhas (Firefox)
    alvo = Math.max(0, Math.min(limite(), alvo + delta));
    comecar();
  }, { passive: false });

  // Se a página rolar por outro meio (teclado, barra), sincroniza.
  addEventListener('scroll', () => { if (!rodando) alvo = atual = scrollY; }, { passive: true });

  // Links internos (#sobre, #projetos...) também usam a rolagem suave.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.getAttribute('href').length < 2) return;
    const destino = document.querySelector(link.getAttribute('href'));
    if (!destino) return;
    e.preventDefault();
    if (!rodando) atual = scrollY;
    alvo = Math.max(0, Math.min(limite(), destino.getBoundingClientRect().top + scrollY - ESPACO_DO_MENU));
    comecar();
  });
}

/* ---------- 3. parallax dos desenhos ---------- */

function iniciarParallax() {
  // Os desenhos só aparecem no computador; no celular não há o que mover,
  // e esse cálculo a cada quadro deixava a página travada.
  if (menosMovimento || !temMouse) return;
  const desenhos = $$('.glyph');
  let ultimoY = -1;
  const quadro = () => {
    // Só recalcula quando a página rolou.
    if (scrollY !== ultimoY) {
      ultimoY = scrollY;
      // Primeiro lê todas as posições, depois escreve: ler e escrever
      // intercalado obriga o navegador a refazer o layout várias vezes.
      const desvios = desenhos.map((d) => {
        const r = d.parentElement.getBoundingClientRect();
        // -0,5 a 0,5 conforme o projeto está acima ou abaixo do meio da tela
        return (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      });
      desenhos.forEach((d, i) => {
        d.style.transform = `translateY(${(-desvios[i] * 60).toFixed(1)}px)`;
      });
    }
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}

export function iniciarScroll() {
  iniciarRevelar();
  iniciarRolagemSuave();
  iniciarParallax();
}

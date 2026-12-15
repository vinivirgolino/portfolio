/*
 * Seção "Projetos":
 *  1. monta o HTML de cada projeto a partir de js/data/projetos.js;
 *  2. anima os desenhos pontilhados da esquerda: as partículas se montam
 *     quando aparecem na tela, "respiram" devagar e fogem do mouse.
 */
import { projetos, apelidosDeIcone } from '../data/projetos.js';
import { desenhos } from './desenhos.js';
import { $, $$, iconeSvg, menosMovimento, temMouse, densidade } from './util.js';

/* ---------- 1. HTML dos projetos ---------- */

const iconeCheck =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

/** Quadro da direita: vídeo do app (recortado pela máscara) ou print do site. */
function midia(p) {
  if (p.video) {
    return `<div class="media bare">
      <video class="pv" src="${p.video}" data-mascara="${p.mascara}" autoplay muted loop playsinline
        preload="metadata" aria-label="Vídeo-demo do app ${p.titulo}"></video>
    </div>`;
  }
  if (p.videoSite) {
    return `<div class="media wide">
      <video class="fill" src="${p.videoSite}" poster="${p.imagem}" autoplay muted loop playsinline
        preload="metadata" aria-label="Vídeo navegando pelo site ${p.titulo}"></video>
    </div>`;
  }
  return `<div class="media">
    <img class="fill" src="${p.imagem}" alt="Página inicial do site ${p.titulo}" loading="lazy">
  </div>`;
}

function cartao(p) {
  const etiqueta = p.noAr ? `<span class="client">${iconeCheck}Cliente real</span>` : '';
  const bolinha = p.noAr ? '<i class="live"></i>' : '';
  const tecnologias = p.tecnologias
    .map((nome) => `<li>${iconeSvg(apelidosDeIcone[nome] || nome)}${nome}</li>`)
    .join('');
  const linkSite = p.site
    ? `<a class="more" href="${p.site}" target="_blank" rel="noopener">Ver site →</a>`
    : '';
  const linkGithub = p.github
    ? `<a class="more" href="${p.github}" target="_blank" rel="noopener">Código no GitHub →</a>`
    : '';

  return `<article class="proj rv">
    <div class="pline" aria-hidden="true"><span>${p.titulo}</span></div>
    <div class="glyph" data-desenho="${p.desenho}" aria-hidden="true"><canvas data-desenho="${p.desenho}"></canvas></div>
    ${midia(p)}
    <div>
      <h3><span class="tt">${p.titulo}</span>${etiqueta}</h3>
      <p class="meta">${bolinha}${p.resumo}</p>
      <p>${p.descricao}</p>
      ${p.detalhes ? `<p>${p.detalhes}</p>` : ''}
      <div class="tech"><ul>${tecnologias}</ul></div>
      <div class="links">
        ${linkSite}
        ${linkGithub}
      </div>
    </div>
  </article>`;
}

export function montarProjetos() {
  $('#projects').innerHTML = projetos.map(cartao).join('');

  // A máscara do vídeo é aplicada pelo JS (e não com style="" no HTML)
  // porque a CSP do site (_headers) bloqueia estilos escritos no HTML.
  $$('video[data-mascara]').forEach((v) => {
    const url = `url("${v.dataset.mascara}")`;
    v.style.webkitMaskImage = url;
    v.style.maskImage = url;
  });

  iniciarVideos();
}

/*
 * Vídeos em loop sem som, tocando sozinhos.
 * No iPhone, vídeo criado por innerHTML às vezes não toca sozinho e mostra o
 * botão de play. Por isso o JS liga "mudo" e "inline" de novo, dá play quando
 * o vídeo aparece na tela (e pausa fora dela, para economizar bateria) e, se o
 * sistema bloquear (ex.: modo de economia de energia), tenta de novo no
 * primeiro toque da pessoa na página.
 */
function iniciarVideos() {
  const videos = $$('#projects video');
  const tocar = (v) => v.play().catch(() => {});

  videos.forEach((v) => {
    v.muted = true;
    v.defaultMuted = true;
    v.playsInline = true;
    v.loop = true;
    v.setAttribute('playsinline', '');
    v.setAttribute('webkit-playsinline', '');
  });

  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) tocar(e.target);
      else e.target.pause();
    });
  }, { threshold: 0.15 });
  videos.forEach((v) => observador.observe(v));

  const destravar = () => {
    videos.forEach((v) => {
      const r = v.getBoundingClientRect();
      if (r.bottom > 0 && r.top < innerHeight) tocar(v);
    });
  };
  addEventListener('touchstart', destravar, { once: true, passive: true });
  addEventListener('click', destravar, { once: true });
}

/* ---------- 2. desenhos de partículas ---------- */

// Gerador de números "aleatórios" com semente fixa: o desenho sai
// sempre igual a cada carregamento.
let semente = 11;
const aleatorio = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

const RAIO_MOUSE = 38; // área (em px) em que as partículas fogem do mouse
let quadros = [];

/** Calcula as partículas de um desenho de acordo com o tamanho do canvas. */
function prepararQuadro(q) {
  const cv = q.canvas;
  const W = cv.clientWidth, H = cv.clientHeight;
  if (!W || !H) return;
  const dpr = densidade();
  cv.width = W * dpr;
  cv.height = H * dpr;
  q.ctx = cv.getContext('2d');
  q.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  q.W = W;
  q.H = H;

  const passo = 2.6;
  const escala = Math.min(W, H) / 2;
  semente = 11;
  const pontos = [];

  // Percorre o canvas numa grade e guarda um ponto onde o desenho tem brilho.
  for (let y = 0; y < H; y += passo) {
    for (let x = 0; x < W; x += passo) {
      const jx = x + (aleatorio() - 0.5) * passo;
      const jy = y + (aleatorio() - 0.5) * passo;
      const brilho = q.desenho((jx - W / 2) / escala, -(jy - H / 2) / escala);
      if (brilho < 0) continue;

      const b = Math.min(1, brilho * 1.15);
      const angulo = aleatorio() * Math.PI * 2;
      const dist = 40 + aleatorio() * 90;
      pontos.push({
        casaX: jx, // posição final ("casa") do ponto
        casaY: jy,
        x: W / 2 + Math.cos(angulo) * dist, // começa espalhado perto do centro
        y: H / 2 + Math.sin(angulo) * dist,
        vx: 0,
        vy: 0,
        r: (0.45 + brilho * 0.75) * passo * 0.5 * (0.7 + aleatorio() * 0.5),
        fase: aleatorio() * Math.PI * 2,
        vel: 0.6 + aleatorio() * 0.8,
        // azul-claro a branco conforme o brilho; raramente um ponto laranja
        cor: aleatorio() < 0.0025
          ? '#e2643c'
          : `rgb(${Math.round(70 + b * 185)},${Math.round(140 + b * 115)},${Math.round(205 + b * 50)})`,
      });
    }
  }
  // Se o desenho já tinha aparecido (ex.: redimensionou a janela), não remonta.
  if (!q.novo) pontos.forEach((p) => { p.x = p.casaX; p.y = p.casaY; });
  q.pontos = pontos;
  if (menosMovimento) pintar(q);
}

function pintar(q) {
  const c = q.ctx;
  if (!c) return;
  c.clearRect(0, 0, q.W, q.H);
  let ultimaCor = '';
  for (const p of q.pontos) {
    if (p.cor !== ultimaCor) c.fillStyle = ultimaCor = p.cor;
    c.beginPath();
    c.arc(menosMovimento ? p.casaX : p.x, menosMovimento ? p.casaY : p.y, p.r, 0, Math.PI * 2);
    c.fill();
  }
}

/** Um passo da física: mola até a casa + "respiração" + fuga do mouse. */
function animar(q, t) {
  for (const p of q.pontos) {
    const alvoX = p.casaX + Math.sin((t / 1100) * p.vel + p.fase) * 1.4;
    const alvoY = p.casaY + Math.cos((t / 1300) * p.vel + p.fase) * 1.4;
    p.vx += (alvoX - p.x) * 0.035;
    p.vy += (alvoY - p.y) * 0.035;

    const dx = p.x - q.mouseX, dy = p.y - q.mouseY, d = Math.hypot(dx, dy);
    if (d < RAIO_MOUSE && d > 0) {
      const forca = (1 - d / RAIO_MOUSE) * 2.2;
      p.vx += (dx / d) * forca;
      p.vy += (dy / d) * forca;
    }
    p.vx *= 0.84; // atrito
    p.vy *= 0.84;
    p.x += p.vx;
    p.y += p.vy;
  }
  pintar(q);
}

export function iniciarDesenhos() {
  quadros = $$('.glyph canvas').map((canvas) => ({
    canvas,
    desenho: desenhos[canvas.dataset.desenho],
    visivel: false,
    novo: true, // ainda não apareceu na tela
    pontos: [],
    mouseX: -999,
    mouseY: -999,
  }));

  // Só anima os desenhos que estão visíveis na tela.
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      const q = quadros.find((k) => k.canvas === e.target);
      q.visivel = e.isIntersecting;
      if (q.visivel) q.novo = false;
    });
  }, { rootMargin: '40px' });
  quadros.forEach((q) => observador.observe(q.canvas));

  if (temMouse) {
    addEventListener('pointermove', (e) => {
      for (const q of quadros) {
        if (!q.visivel) continue;
        const r = q.canvas.getBoundingClientRect();
        q.mouseX = e.clientX - r.left;
        q.mouseY = e.clientY - r.top;
      }
    }, { passive: true });
  }

  const preparar = () => quadros.forEach(prepararQuadro);
  preparar();
  document.fonts.ready.then(preparar);

  // Ao redimensionar a largura, recalcula (com um pequeno atraso).
  let espera, larguraAnterior = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === larguraAnterior) return;
    larguraAnterior = innerWidth;
    clearTimeout(espera);
    espera = setTimeout(preparar, 200);
  });

  if (!menosMovimento) {
    const loop = (t) => {
      for (const q of quadros) if (q.visivel) animar(q, t);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

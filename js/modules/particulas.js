/*
 * Partículas do site:
 *  - Fundo: pontinhos brancos que flutuam devagar atrás de tudo (#dots).
 *  - Início: partículas que formam </>, um celular e um banco de dados
 *    (Web, Mobile, Back-end e dados). Trocam sozinhas a cada ~5 s ou pelos
 *    botões, e no computador fogem do mouse.
 */
import { $, $$, menosMovimento, temMouse, densidade } from './util.js';

/* ---------- fundo com pontinhos ---------- */

const fundo = $('#dots');
const ctxFundo = fundo.getContext('2d');
let pontinhos = [], FW = 0, FH = 0;

// Os pontinhos usam só 4 níveis de transparência: assim cada nível é
// desenhado de uma vez (4 comandos por quadro em vez de um por ponto).
const NIVEIS = [0.08, 0.12, 0.16, 0.2];

function prepararFundo() {
  // No celular o fundo é desenhado em resolução 1x: os pontos são tão
  // pequenos e apagados que não dá para ver diferença, e pesa bem menos.
  const dpr = temMouse ? densidade() : 1;
  FW = innerWidth;
  FH = innerHeight;
  fundo.width = FW * dpr;
  fundo.height = FH * dpr;
  ctxFundo.setTransform(dpr, 0, 0, dpr, 0, 0);
  // Quantidade proporcional ao tamanho da tela (1 ponto a cada 1500 px²).
  pontinhos = Array.from({ length: Math.round((FW * FH) / 1500) }, () => ({
    x: Math.random() * FW,
    y: Math.random() * FH,
    tam: 0.8 + Math.random() * 1.1,
    nivel: Math.floor(Math.random() * NIVEIS.length),
    vx: (Math.random() - 0.3) * 0.12,
    vy: -0.05 - Math.random() * 0.18, // sobem devagar
    fase: Math.random() * Math.PI * 2,
  }));
}

function desenharFundo(t) {
  ctxFundo.clearRect(0, 0, FW, FH);
  const porNivel = NIVEIS.map(() => []);
  for (const d of pontinhos) {
    if (!menosMovimento) {
      d.x += d.vx + Math.sin(t / 2400 + d.fase) * 0.08;
      d.y += d.vy;
      // quem sai por cima volta por baixo; dos lados, volta pelo outro lado
      if (d.y < -4) { d.y = FH + 4; d.x = Math.random() * FW; }
      if (d.x > FW + 4) d.x = -4;
      if (d.x < -4) d.x = FW + 4;
    }
    porNivel[d.nivel].push(d);
  }
  porNivel.forEach((grupo, i) => {
    ctxFundo.fillStyle = `rgba(255,255,255,${NIVEIS[i]})`;
    ctxFundo.beginPath();
    for (const d of grupo) ctxFundo.rect(d.x, d.y, d.tam, d.tam);
    ctxFundo.fill();
  });
}

/* ---------- partículas do início ---------- */

const palco = $('#hero');
const ctxPalco = palco.getContext('2d');
const botoes = $$('.morph button');
const barraBotoes = $('.morph');
const formas = ['codigo', 'celular', 'banco'];
const CORES = ['#ffffff', '#bcdcff', '#e2643c']; // branco, azul-claro e o laranja raro
const RAIO_MOUSE = 90;

let particulas = [], alvos = [], atual = 0, PW = 0, PH = 0;
let inicioVisivel = true, mouseX = -9999, mouseY = -9999, relogio;

/**
 * Desenha a forma num canvas escondido e devolve as posições dos pixels
 * preenchidos: é para lá que as partículas vão.
 */
function pontosDaForma(forma, baseX, baseY, tamanho, espaco) {
  const s = Math.round(tamanho);
  const tela = document.createElement('canvas');
  tela.width = tela.height = s;
  const g = tela.getContext('2d');
  g.fillStyle = g.strokeStyle = '#fff';
  g.lineCap = 'round';
  g.lineJoin = 'round';

  if (forma === 'codigo') {
    g.font = `700 ${s * 0.5}px "Inter Tight", Inter, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('</>', s / 2, s / 2);
  }

  if (forma === 'celular') {
    const w = s * 0.44, h = s * 0.84, x = (s - w) / 2, y = (s - h) / 2;
    g.lineWidth = s * 0.055;
    g.beginPath(); g.roundRect(x, y, w, h, s * 0.08); g.stroke(); // corpo
    g.beginPath(); g.roundRect(x + w * 0.36, y + h * 0.06, w * 0.28, h * 0.03, 6); g.fill(); // alto-falante
    g.lineWidth = s * 0.04; // gráfico na tela
    g.beginPath();
    g.moveTo(x + w * 0.2, y + h * 0.42);
    g.lineTo(x + w * 0.4, y + h * 0.33);
    g.lineTo(x + w * 0.56, y + h * 0.38);
    g.lineTo(x + w * 0.8, y + h * 0.22);
    g.stroke();
    for (let i = 0; i < 3; i++) g.fillRect(x + w * 0.2, y + h * (0.56 + i * 0.1), w * (0.6 - i * 0.16), h * 0.05);
  }

  if (forma === 'banco') {
    const w = s * 0.6, ry = s * 0.09, y0 = s * 0.2, y1 = s * 0.8, cx = s / 2;
    g.lineWidth = s * 0.06;
    g.beginPath(); g.ellipse(cx, y0, w / 2, ry, 0, 0, Math.PI * 2); g.stroke(); // tampa
    for (const k of [1 / 3, 2 / 3, 1]) { // "discos" do cilindro
      g.beginPath(); g.ellipse(cx, y0 + (y1 - y0) * k, w / 2, ry, 0, 0, Math.PI); g.stroke();
    }
    g.beginPath();
    g.moveTo(cx - w / 2, y0); g.lineTo(cx - w / 2, y1);
    g.moveTo(cx + w / 2, y0); g.lineTo(cx + w / 2, y1);
    g.stroke();
  }

  const dados = g.getImageData(0, 0, s, s).data;
  const pontos = [];
  for (let y = 0; y < s; y += espaco) {
    for (let x = 0; x < s; x += espaco) {
      if (dados[(y * s + x) * 4 + 3] > 120) {
        pontos.push({
          x: baseX + x + (Math.random() - 0.5) * espaco * 0.6,
          y: baseY + y + (Math.random() - 0.5) * espaco * 0.6,
        });
      }
    }
  }
  // Embaralha, para a troca entre formas parecer orgânica.
  for (let i = pontos.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pontos[i], pontos[j]] = [pontos[j], pontos[i]];
  }
  return pontos;
}

/** Recalcula tamanhos e posições (no início e ao redimensionar). */
function prepararInicio() {
  const dpr = densidade();
  PW = palco.clientWidth;
  PH = palco.clientHeight;
  palco.width = PW * dpr;
  palco.height = PH * dpr;
  ctxPalco.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Celular: desenho centralizado abaixo do texto.
  // Computador: desenho à direita, com os botões logo abaixo dele.
  const celular = PW < 760;
  const tamanho = celular ? Math.min(PH * 0.94, PW * 0.8) : Math.min(PW * 0.36, PH * 0.62);
  const baseX = celular ? (PW - tamanho) / 2 : PW * 0.75 - tamanho / 2;
  const baseY = celular ? (PH - tamanho) / 2 : PH * 0.46 - tamanho / 2;
  const espaco = celular ? 3 : 4;

  if (celular) {
    barraBotoes.style.left = barraBotoes.style.top = '';
  } else {
    barraBotoes.style.left = `${baseX + tamanho / 2}px`;
    barraBotoes.style.top = `${baseY + tamanho + 18}px`;
  }

  alvos = formas.map((f) => pontosDaForma(f, baseX, baseY, tamanho, espaco));
  const total = Math.max(...alvos.map((p) => p.length));
  const antigas = particulas;
  particulas = Array.from({ length: total }, (_, i) => antigas[i] || {
    x: Math.random() * PW,
    y: Math.random() * PH,
    vx: 0,
    vy: 0,
    tam: 1.5 + Math.random() * 1.3,
    cor: Math.random() < 0.025 ? 2 : Math.random() < 0.2 ? 1 : 0, // índice em CORES
    fase: Math.random() * Math.PI * 2,
  });
  mostrarForma(atual);
}

/** Manda cada partícula para um ponto da forma i e marca o botão ativo. */
function mostrarForma(i) {
  atual = i;
  const pontos = alvos[i];
  particulas.forEach((p, k) => {
    const alvo = pontos[k % pontos.length];
    p.alvoX = alvo.x;
    p.alvoY = alvo.y;
  });
  botoes.forEach((b, k) => b.classList.toggle('on', k === i));
}

/** Troca de forma sozinha a cada 4,8 s (reinicia ao clicar num botão). */
function trocaAutomatica() {
  clearInterval(relogio);
  if (!menosMovimento) relogio = setInterval(() => mostrarForma((atual + 1) % formas.length), 4800);
}

function desenharInicio(t) {
  ctxPalco.clearRect(0, 0, PW, PH);
  const porCor = [[], [], []];
  for (const p of particulas) {
    if (menosMovimento) {
      p.x = p.alvoX;
      p.y = p.alvoY;
    } else {
      const balanco = Math.sin(t / 900 + p.fase) * 1.2;
      p.vx = (p.vx + (p.alvoX + balanco - p.x) * 0.014) * 0.86;
      p.vy = (p.vy + (p.alvoY + balanco - p.y) * 0.014) * 0.86;
      const dx = p.x - mouseX, dy = p.y - mouseY, d2 = dx * dx + dy * dy;
      if (d2 < RAIO_MOUSE * RAIO_MOUSE) {
        const d = Math.sqrt(d2) || 1, forca = (1 - d / RAIO_MOUSE) * 5;
        p.vx += (dx / d) * forca;
        p.vy += (dy / d) * forca;
      }
      p.x += p.vx;
      p.y += p.vy;
    }
    porCor[p.cor].push(p);
  }
  // Agrupar por cor deixa o desenho bem mais rápido (um fill por cor).
  porCor.forEach((grupo, i) => {
    ctxPalco.fillStyle = CORES[i];
    ctxPalco.beginPath();
    for (const p of grupo) ctxPalco.rect(p.x, p.y, p.tam, p.tam);
    ctxPalco.fill();
  });
}

/* ---------- liga tudo ---------- */

export function iniciarParticulas() {
  const inicio = $('.top');

  botoes.forEach((b, k) => b.addEventListener('click', () => { mostrarForma(k); trocaAutomatica(); }));

  if (temMouse) {
    inicio.addEventListener('pointermove', (e) => {
      const r = palco.getBoundingClientRect();
      mouseX = e.clientX - r.left;
      mouseY = e.clientY - r.top;
    });
  }
  inicio.addEventListener('pointerleave', () => { mouseX = mouseY = -9999; });

  // Não gasta processamento com o início quando ele sai da tela.
  new IntersectionObserver((e) => { inicioVisivel = e[0].isIntersecting; }).observe(inicio);

  prepararFundo();
  prepararInicio();
  trocaAutomatica();
  // A forma "</>" usa a fonte Inter Tight: refaz quando ela terminar de carregar.
  document.fonts.ready.then(prepararInicio);

  let quadro = 0;
  const loop = (t) => {
    // No celular o fundo anda a 30 quadros por segundo: o movimento é tão
    // lento que ninguém nota, e sobra fôlego para o resto da página.
    quadro++;
    if (temMouse || quadro % 2 === 0) desenharFundo(t);
    if (inicioVisivel) desenharInicio(t);
    if (!menosMovimento) requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  let espera, larguraAnterior = innerWidth;
  addEventListener('resize', () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      prepararFundo();
      // No celular a barra de endereço muda a altura ao rolar; só refaz o
      // início quando a LARGURA muda, para o desenho não "pular".
      if (innerWidth !== larguraAnterior) {
        larguraAnterior = innerWidth;
        prepararInicio();
      }
    }, 200);
  });
}

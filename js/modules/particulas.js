/*
 * Partículas do site:
 *  - Fundo: pontinhos brancos que flutuam devagar atrás de tudo (#fundo).
 *  - Início: partículas que formam </>, um celular e um banco de dados
 *    (Web, Mobile, Back-end e dados). Trocam sozinhas a cada ~5 s ou pelos
 *    botões, e no computador fogem do mouse.
 */
import {
  $,
  $$,
  menosMovimento,
  temMouse,
  densidade,
  ajustarCanvas,
  aoRedimensionar,
  LARANJA,
} from './util.js';

/* ---------- fundo com pontinhos ---------- */

const fundo = $('#fundo');
const AREA_POR_PONTO = 1500; // px² de tela para cada pontinho
const MARGEM_FUNDO = 4; // px fora da tela antes de o ponto dar a volta
let ctxFundo;
let pontinhos = [];
let larguraFundo = 0;
let alturaFundo = 0;

// Os pontinhos usam só 4 níveis de transparência: assim cada nível é
// desenhado de uma vez (4 comandos por quadro em vez de um por ponto).
const NIVEIS = [0.08, 0.12, 0.16, 0.2];

/** Ajusta o canvas do fundo ao tamanho da janela e sorteia os pontinhos. */
function prepararFundo() {
  // No celular o fundo é desenhado em resolução 1x: os pontos são tão
  // pequenos e apagados que não dá para ver diferença, e pesa bem menos.
  const dpr = temMouse ? densidade() : 1;
  larguraFundo = innerWidth;
  alturaFundo = innerHeight;
  ctxFundo = ajustarCanvas(fundo, larguraFundo, alturaFundo, dpr);
  // Quantidade proporcional ao tamanho da tela.
  pontinhos = Array.from(
    { length: Math.round((larguraFundo * alturaFundo) / AREA_POR_PONTO) },
    () => ({
      x: Math.random() * larguraFundo,
      y: Math.random() * alturaFundo,
      tam: 0.8 + Math.random() * 1.1,
      nivel: Math.floor(Math.random() * NIVEIS.length),
      vx: (Math.random() - 0.3) * 0.12,
      vy: -0.05 - Math.random() * 0.18, // sobem devagar
      fase: Math.random() * Math.PI * 2,
    }),
  );
}

/**
 * Move os pontinhos do fundo e desenha um quadro.
 * @param {number} tempo momento do quadro, em ms
 */
function desenharFundo(tempo) {
  ctxFundo.clearRect(0, 0, larguraFundo, alturaFundo);
  const porNivel = NIVEIS.map(() => []);
  for (const ponto of pontinhos) {
    if (!menosMovimento) {
      ponto.x += ponto.vx + Math.sin(tempo / 2400 + ponto.fase) * 0.08;
      ponto.y += ponto.vy;
      // quem sai por cima volta por baixo; dos lados, volta pelo outro lado
      if (ponto.y < -MARGEM_FUNDO) {
        ponto.y = alturaFundo + MARGEM_FUNDO;
        ponto.x = Math.random() * larguraFundo;
      }
      if (ponto.x > larguraFundo + MARGEM_FUNDO) {
        ponto.x = -MARGEM_FUNDO;
      }
      if (ponto.x < -MARGEM_FUNDO) {
        ponto.x = larguraFundo + MARGEM_FUNDO;
      }
    }
    porNivel[ponto.nivel].push(ponto);
  }
  porNivel.forEach((grupo, i) => {
    ctxFundo.fillStyle = `rgba(255,255,255,${NIVEIS[i]})`;
    ctxFundo.beginPath();
    for (const ponto of grupo) {
      ctxFundo.rect(ponto.x, ponto.y, ponto.tam, ponto.tam);
    }
    ctxFundo.fill();
  });
}

/* ---------- partículas do início ---------- */

const palco = $('#particulas');
const botoes = $$('.formas button');
const barraBotoes = $('.formas');
const CORES = ['#ffffff', '#bcdcff', LARANJA]; // branco, azul-claro e o laranja raro
const RAIO_MOUSE = 90; // px em que as partículas fogem do mouse
const LONGE = -9999; // posição do mouse quando ele está fora
const LARGURA_CELULAR = 760; // px; igual ao @media do início em css/layout.css
const ESPACO_BOTOES = 18; // px entre o desenho e os botões
const TEMPO_POR_FORMA = 4800; // ms
const OPACIDADE_MINIMA = 120; // de 0 a 255: acima disso o pixel vira ponto

// física das partículas
const MOLA = 0.014; // força que puxa até o alvo
const ATRITO = 0.86;
const FORCA_FUGA = 5;

let ctxPalco;
let particulas = [];
let alvos = [];
let atual = 0;
let larguraPalco = 0;
let alturaPalco = 0;
let inicioVisivel = true;
let mouseX = LONGE;
let mouseY = LONGE;
let relogio;

/**
 * Desenha "</>" (Web) no centro de um quadrado.
 * @param {CanvasRenderingContext2D} ctx onde desenhar
 * @param {number} lado lado do quadrado, em px
 */
function desenharCodigo(ctx, lado) {
  ctx.font = `700 ${lado * 0.5}px "Inter Tight", Inter, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('</>', lado / 2, lado / 2);
}

/**
 * Adiciona um retângulo arredondado ao caminho atual do canvas.
 * Navegadores sem roundRect usam cantos retos.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} x canto esquerdo, em px
 * @param {number} y topo, em px
 * @param {number} largura em px
 * @param {number} altura em px
 * @param {number} raio raio dos cantos, em px
 */
function retangulo(ctx, x, y, largura, altura, raio) {
  if (ctx.roundRect) {
    ctx.roundRect(x, y, largura, altura, raio);
  } else {
    ctx.rect(x, y, largura, altura);
  }
}

/**
 * Desenha um celular (Mobile) no centro de um quadrado.
 * @param {CanvasRenderingContext2D} ctx onde desenhar
 * @param {number} lado lado do quadrado, em px
 */
function desenharCelular(ctx, lado) {
  const largura = lado * 0.44;
  const altura = lado * 0.84;
  const x = (lado - largura) / 2;
  const y = (lado - altura) / 2;

  // corpo
  ctx.lineWidth = lado * 0.055;
  ctx.beginPath();
  retangulo(ctx, x, y, largura, altura, lado * 0.08);
  ctx.stroke();

  // alto-falante
  ctx.beginPath();
  retangulo(ctx, x + largura * 0.36, y + altura * 0.06, largura * 0.28, altura * 0.03, 6);
  ctx.fill();

  desenharTela(ctx, lado, x, y, largura, altura);
}

/**
 * Desenha o gráfico e as linhas de texto dentro do celular.
 * @param {CanvasRenderingContext2D} ctx onde desenhar
 * @param {number} lado lado do quadrado, em px
 * @param {number} x canto esquerdo do celular, em px
 * @param {number} y topo do celular, em px
 * @param {number} largura largura do celular, em px
 * @param {number} altura altura do celular, em px
 */
function desenharTela(ctx, lado, x, y, largura, altura) {
  // gráfico
  ctx.lineWidth = lado * 0.04;
  ctx.beginPath();
  ctx.moveTo(x + largura * 0.2, y + altura * 0.42);
  ctx.lineTo(x + largura * 0.4, y + altura * 0.33);
  ctx.lineTo(x + largura * 0.56, y + altura * 0.38);
  ctx.lineTo(x + largura * 0.8, y + altura * 0.22);
  ctx.stroke();

  // linhas de texto
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(
      x + largura * 0.2,
      y + altura * (0.56 + i * 0.1),
      largura * (0.6 - i * 0.16),
      altura * 0.05,
    );
  }
}

/**
 * Desenha um cilindro de banco de dados (Back-end e dados) num quadrado.
 * @param {CanvasRenderingContext2D} ctx onde desenhar
 * @param {number} lado lado do quadrado, em px
 */
function desenharBanco(ctx, lado) {
  const centro = lado / 2;
  const raioX = lado * 0.3;
  const raioY = lado * 0.09;
  const topo = lado * 0.2;
  const base = lado * 0.8;
  ctx.lineWidth = lado * 0.06;

  // tampa
  ctx.beginPath();
  ctx.ellipse(centro, topo, raioX, raioY, 0, 0, Math.PI * 2);
  ctx.stroke();

  // "discos" do cilindro
  for (const fracao of [1 / 3, 2 / 3, 1]) {
    ctx.beginPath();
    ctx.ellipse(centro, topo + (base - topo) * fracao, raioX, raioY, 0, 0, Math.PI);
    ctx.stroke();
  }

  // laterais
  ctx.beginPath();
  for (const x of [centro - raioX, centro + raioX]) {
    ctx.moveTo(x, topo);
    ctx.lineTo(x, base);
  }
  ctx.stroke();
}

// Mesma ordem dos botões Web, Mobile e Back-end e dados.
const formas = [desenharCodigo, desenharCelular, desenharBanco];

/**
 * Lê onde estão os pixels preenchidos de um canvas quadrado.
 * @param {CanvasRenderingContext2D} ctx canvas já desenhado
 * @param {number} lado lado do canvas, em px
 * @param {number} espaco distância entre uma leitura e outra, em px
 * @returns {{x: number, y: number}[]} posições dentro do canvas
 */
function lerPontos(ctx, lado, espaco) {
  const pixels = ctx.getImageData(0, 0, lado, lado).data;
  const pontos = [];
  for (let y = 0; y < lado; y += espaco) {
    for (let x = 0; x < lado; x += espaco) {
      const opacidade = pixels[(y * lado + x) * 4 + 3]; // 4 valores por pixel: RGBA
      if (opacidade > OPACIDADE_MINIMA) {
        pontos.push({ x, y });
      }
    }
  }
  return pontos;
}

/**
 * Embaralha uma lista (Fisher-Yates). Altera a própria lista recebida.
 * @template T
 * @param {T[]} lista
 * @returns {T[]} a mesma lista, em ordem aleatória
 */
function embaralhar(lista) {
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista;
}

/**
 * Desenha a forma num canvas escondido e devolve, em ordem aleatória, os
 * pontos preenchidos: é para lá que as partículas vão.
 * @param {(ctx: CanvasRenderingContext2D, lado: number) => void} desenhar uma das formas
 * @param {number} baseX canto esquerdo da forma no palco, em px
 * @param {number} baseY topo da forma no palco, em px
 * @param {number} tamanho lado da forma, em px
 * @param {number} espaco distância entre os pontos, em px
 * @returns {{x: number, y: number}[]} posições no palco
 */
function pontosDaForma(desenhar, baseX, baseY, tamanho, espaco) {
  const lado = Math.round(tamanho);
  const tela = document.createElement('canvas');
  tela.width = tela.height = lado;
  const ctx = tela.getContext('2d');
  ctx.fillStyle = ctx.strokeStyle = '#fff';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  desenhar(ctx, lado);

  // Tira os pontos da grade perfeita, para parecer orgânico.
  const desvio = () => (Math.random() - 0.5) * espaco * 0.6;
  const pontos = lerPontos(ctx, lado, espaco).map((ponto) => ({
    x: baseX + ponto.x + desvio(),
    y: baseY + ponto.y + desvio(),
  }));
  return embaralhar(pontos);
}

/**
 * Sorteia uma cor: quase sempre branco, às vezes azul, raramente laranja.
 * @returns {number} índice em CORES
 */
function sortearCor() {
  if (Math.random() < 0.025) {
    return 2;
  }
  return Math.random() < 0.2 ? 1 : 0;
}

/**
 * Cria uma partícula parada num ponto qualquer do palco.
 * O destino (alvoX e alvoY) é definido depois, por mostrarForma.
 * @returns {object} posição (x, y), velocidade (vx, vy), tam, cor e fase do balanço
 */
function criarParticula() {
  return {
    x: Math.random() * larguraPalco,
    y: Math.random() * alturaPalco,
    vx: 0,
    vy: 0,
    tam: 1.5 + Math.random() * 1.3,
    cor: sortearCor(),
    fase: Math.random() * Math.PI * 2,
  };
}

/**
 * Ajusta o palco ao tamanho atual e recalcula formas, botões e partículas.
 * Use no começo e sempre que a largura da janela mudar.
 */
function prepararInicio() {
  larguraPalco = palco.clientWidth;
  alturaPalco = palco.clientHeight;
  ctxPalco = ajustarCanvas(palco, larguraPalco, alturaPalco, densidade());

  // Celular: desenho centralizado abaixo do texto.
  // Computador: desenho à direita, com os botões logo abaixo dele.
  const celular = larguraPalco < LARGURA_CELULAR;
  const tamanho = celular
    ? Math.min(alturaPalco * 0.94, larguraPalco * 0.8)
    : Math.min(larguraPalco * 0.36, alturaPalco * 0.62);
  const baseX = celular ? (larguraPalco - tamanho) / 2 : larguraPalco * 0.75 - tamanho / 2;
  const baseY = celular ? (alturaPalco - tamanho) / 2 : alturaPalco * 0.46 - tamanho / 2;
  const espaco = celular ? 3 : 4;

  if (celular) {
    barraBotoes.style.left = barraBotoes.style.top = '';
  } else {
    barraBotoes.style.left = `${baseX + tamanho / 2}px`;
    barraBotoes.style.top = `${baseY + tamanho + ESPACO_BOTOES}px`;
  }

  alvos = formas.map((desenhar) => pontosDaForma(desenhar, baseX, baseY, tamanho, espaco));
  const total = Math.max(...alvos.map((pontos) => pontos.length));
  const antigas = particulas;
  particulas = Array.from({ length: total }, (_, i) => antigas[i] || criarParticula());
  mostrarForma(atual);
}

/**
 * Manda cada partícula para um ponto da forma e marca o botão ativo.
 * @param {number} forma índice em formas
 */
function mostrarForma(forma) {
  atual = forma;
  const pontos = alvos[forma];
  particulas.forEach((particula, posicao) => {
    const alvo = pontos[posicao % pontos.length];
    particula.alvoX = alvo.x;
    particula.alvoY = alvo.y;
  });
  botoes.forEach((botao, posicao) => botao.classList.toggle('ativo', posicao === forma));
}

/**
 * Troca de forma sozinha de tempos em tempos. Chamar de novo reinicia a
 * contagem. Não troca para quem pediu menos animação.
 */
function trocaAutomatica() {
  clearInterval(relogio);
  if (!menosMovimento) {
    relogio = setInterval(() => mostrarForma((atual + 1) % formas.length), TEMPO_POR_FORMA);
  }
}

/**
 * Um passo da física: mola até o alvo + balanço + fuga do mouse.
 * @param {object} particula alterada no lugar
 * @param {number} tempo momento do quadro, em ms
 */
function moverParticula(particula, tempo) {
  const balanco = Math.sin(tempo / 900 + particula.fase) * 1.2;
  particula.vx = (particula.vx + (particula.alvoX + balanco - particula.x) * MOLA) * ATRITO;
  particula.vy = (particula.vy + (particula.alvoY + balanco - particula.y) * MOLA) * ATRITO;

  const dx = particula.x - mouseX;
  const dy = particula.y - mouseY;
  const distancia = Math.hypot(dx, dy) || 1;
  if (distancia < RAIO_MOUSE) {
    const forca = (1 - distancia / RAIO_MOUSE) * FORCA_FUGA;
    particula.vx += (dx / distancia) * forca;
    particula.vy += (dy / distancia) * forca;
  }
  particula.x += particula.vx;
  particula.y += particula.vy;
}

/**
 * Move as partículas do início e desenha um quadro.
 * @param {number} tempo momento do quadro, em ms
 */
function desenharInicio(tempo) {
  ctxPalco.clearRect(0, 0, larguraPalco, alturaPalco);
  const porCor = [[], [], []];
  for (const particula of particulas) {
    if (menosMovimento) {
      particula.x = particula.alvoX;
      particula.y = particula.alvoY;
    } else {
      moverParticula(particula, tempo);
    }
    porCor[particula.cor].push(particula);
  }
  // Agrupar por cor deixa o desenho bem mais rápido (um fill por cor).
  porCor.forEach((grupo, i) => {
    ctxPalco.fillStyle = CORES[i];
    ctxPalco.beginPath();
    for (const particula of grupo) {
      ctxPalco.rect(particula.x, particula.y, particula.tam, particula.tam);
    }
    ctxPalco.fill();
  });
}

/* ---------- liga tudo ---------- */

/** Faz cada botão (Web, Mobile, Back-end e dados) mostrar a sua forma. */
function ligarBotoes() {
  botoes.forEach((botao, i) => {
    botao.addEventListener('click', () => {
      mostrarForma(i);
      trocaAutomatica();
    });
  });
}

/**
 * Guarda a posição do mouse no palco, para as partículas fugirem dele.
 * @param {HTMLElement} inicio área em que o mouse conta
 */
function seguirMouse(inicio) {
  if (temMouse) {
    inicio.addEventListener('pointermove', (evento) => {
      const caixa = palco.getBoundingClientRect();
      mouseX = evento.clientX - caixa.left;
      mouseY = evento.clientY - caixa.top;
    });
  }
  inicio.addEventListener('pointerleave', () => {
    mouseX = mouseY = LONGE;
  });
}

let quadro = 0; // quadros já desenhados

/**
 * Desenha um quadro e pede o próximo. Com menos animação, desenha só um.
 * @param {number} tempo momento do quadro, em ms
 */
function animarQuadro(tempo) {
  // No celular o fundo anda a 30 quadros por segundo: o movimento é tão
  // lento que ninguém nota, e sobra fôlego para o resto da página.
  quadro++;
  if (temMouse || quadro % 2 === 0) {
    desenharFundo(tempo);
  }
  if (inicioVisivel) {
    desenharInicio(tempo);
  }
  if (!menosMovimento) {
    requestAnimationFrame(animarQuadro);
  }
}

/** Liga o fundo de pontinhos e as partículas do início. */
export function iniciarParticulas() {
  const inicio = $('.inicio');

  ligarBotoes();
  seguirMouse(inicio);
  // Não gasta processamento com o início quando ele sai da tela.
  new IntersectionObserver(([entrada]) => {
    inicioVisivel = entrada.isIntersecting;
  }).observe(inicio);

  prepararFundo();
  prepararInicio();
  trocaAutomatica();
  // A forma "</>" usa a fonte Inter Tight: refaz quando ela terminar de carregar.
  document.fonts.ready.then(prepararInicio);
  requestAnimationFrame(animarQuadro);

  aoRedimensionar((mudouLargura) => {
    prepararFundo();
    // Só refaz o início quando a LARGURA muda, para o desenho não "pular".
    if (mudouLargura) {
      prepararInicio();
    }
  });
}

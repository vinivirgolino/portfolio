/*
 * Seção "Projetos":
 *  1. monta o HTML de cada projeto a partir de js/data/projetos.js;
 *  2. anima os desenhos pontilhados da esquerda: as partículas se montam
 *     quando aparecem na tela, "respiram" devagar e fogem do mouse.
 */
import { projetos, apelidosDeIcone } from '../data/projetos.js';
import { desenhos } from './desenhos.js';
import {
  $,
  $$,
  iconeSvg,
  menosMovimento,
  temMouse,
  densidade,
  ajustarCanvas,
  aoRedimensionar,
  LARANJA,
} from './util.js';

/* ---------- 1. HTML dos projetos ---------- */

const iconeCheck =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

// Sem autoplay para quem pediu menos animação no sistema: fica só a capa.
const autoplay = menosMovimento ? '' : 'autoplay';

/**
 * Monta o quadro da direita: vídeo do app (recortado pela máscara), gravação
 * ou print do site, conforme os campos que o projeto tem.
 * @param {object} projeto item de js/data/projetos.js
 * @returns {string} HTML
 */
function midia(projeto) {
  if (projeto.video) {
    return `<div class="midia sem-quadro">
      <video class="video-app" src="${projeto.video}" poster="${projeto.imagem}" data-mascara="${projeto.mascara}"
        data-titulo="${projeto.titulo}" ${autoplay} muted loop playsinline preload="metadata"
        aria-label="Vídeo-demo do app ${projeto.titulo}"></video>
    </div>`;
  }
  if (projeto.videoSite) {
    return `<div class="midia larga">
      <video class="preencher" src="${projeto.videoSite}" poster="${projeto.imagem}"
        data-titulo="${projeto.titulo}" ${autoplay} muted loop playsinline preload="metadata"
        aria-label="Vídeo navegando pelo site ${projeto.titulo}"></video>
    </div>`;
  }
  return `<div class="midia">
    <img class="preencher" src="${projeto.imagem}" alt="Página inicial do site ${projeto.titulo}" loading="lazy">
  </div>`;
}

/**
 * Monta um link do projeto, que abre em outra aba.
 * @param {string} [url] endereço; sem ele, não há link
 * @param {string} texto
 * @returns {string} HTML, ou '' se não houver endereço
 */
function link(url, texto) {
  if (!url) {
    return '';
  }
  return `<a class="link-projeto" href="${url}" target="_blank" rel="noopener">${texto}</a>`;
}

/**
 * Monta o cartão completo de um projeto: desenho, mídia, textos e links.
 * @param {object} projeto item de js/data/projetos.js
 * @returns {string} HTML
 */
function cartao(projeto) {
  const etiqueta = projeto.noAr
    ? `<span class="cliente-real">${iconeCheck}Cliente real</span>`
    : '';
  const bolinha = projeto.noAr ? '<i class="no-ar"></i>' : '';
  const tecnologias = projeto.tecnologias
    .map((nome) => `<li>${iconeSvg(apelidosDeIcone[nome] || nome)}${nome}</li>`)
    .join('');

  return `<article class="projeto revelar">
    <div class="projeto-linha" aria-hidden="true"><span>${projeto.titulo}</span></div>
    <div class="desenho" data-desenho="${projeto.desenho}" aria-hidden="true"><canvas data-desenho="${projeto.desenho}"></canvas></div>
    ${midia(projeto)}
    <div>
      <h3><span class="projeto-titulo">${projeto.titulo}</span>${etiqueta}</h3>
      <p class="projeto-resumo">${bolinha}${projeto.resumo}</p>
      <p>${projeto.descricao}</p>
      ${projeto.detalhes ? `<p>${projeto.detalhes}</p>` : ''}
      <div class="tecnologias"><ul>${tecnologias}</ul></div>
      <div class="projeto-links">
        ${link(projeto.site, 'Ver site →')}
        ${link(projeto.github, 'Código no GitHub →')}
      </div>
    </div>
  </article>`;
}

/** Coloca na página todos os projetos de js/data/projetos.js e liga os vídeos. */
export function montarProjetos() {
  $('#lista-projetos').innerHTML = projetos.map(cartao).join('');

  // A máscara do vídeo é aplicada pelo JS (e não com style="" no HTML)
  // porque a CSP do site (_headers) bloqueia estilos escritos no HTML.
  $$('video[data-mascara]').forEach((video) => {
    const url = `url("${video.dataset.mascara}")`;
    video.style.webkitMaskImage = url;
    video.style.maskImage = url;
  });

  iniciarVideos();
}

/*
 * Vídeos em loop sem som: tocam quando aparecem na tela e pausam fora dela,
 * para economizar bateria. Quem pediu menos animação no sistema vê só a capa.
 * No iPhone, vídeo criado por innerHTML às vezes não toca sozinho. Por isso o
 * JS liga "mudo" e "inline" de novo e, se o sistema bloquear (ex.: modo de
 * economia de energia), tenta outra vez no primeiro toque da pessoa na página.
 */
const PARTE_VISIVEL = 0.15; // fração do vídeo na tela para ele tocar

/**
 * Toca os vídeos que estão na tela e pausa os outros.
 * @param {HTMLVideoElement[]} videos
 */
function observarVideos(videos) {
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          tocar(entrada.target);
        } else {
          entrada.target.pause();
        }
      });
    },
    { threshold: PARTE_VISIVEL },
  );
  videos.forEach((video) => observador.observe(video));
}

/**
 * No primeiro toque ou clique na página, toca os vídeos visíveis que o
 * sistema tinha bloqueado.
 * @param {HTMLVideoElement[]} videos
 */
function destravarNoPrimeiroToque(videos) {
  const destravar = () => {
    videos.forEach((video) => {
      const caixa = video.getBoundingClientRect();
      if (caixa.bottom > 0 && caixa.top < innerHeight) {
        tocar(video);
      }
    });
  };
  addEventListener('touchstart', destravar, { once: true, passive: true });
  addEventListener('click', destravar, { once: true });
}

/** Prepara e liga todos os vídeos dos projetos. */
function iniciarVideos() {
  const videos = $$('#lista-projetos video');
  videos.forEach((video) => {
    prepararVideo(video);
    video.addEventListener('error', () => trocarPelaCapa(video), { once: true });
  });
  if (!menosMovimento) {
    observarVideos(videos);
    destravarNoPrimeiroToque(videos);
  }
}

/**
 * Deixa o vídeo mudo e "inline", condições para tocar sozinho no iPhone.
 * @param {HTMLVideoElement} video
 */
function prepararVideo(video) {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute('webkit-playsinline', '');
}

/**
 * Tenta tocar o vídeo. Bloqueios do sistema são ignorados.
 * @param {HTMLVideoElement} video
 */
function tocar(video) {
  video.play().catch((erro) => {
    // NotAllowedError (sistema bloqueou) e AbortError (pausou antes de começar)
    // são esperados; arquivo com defeito é tratado no evento "error" do vídeo.
    const esperados = ['NotAllowedError', 'AbortError', 'NotSupportedError'];
    if (!esperados.includes(erro.name)) {
      console.warn('Vídeo não tocou:', video.src, erro);
    }
  });
}

/**
 * Troca um vídeo que não carregou pela capa dele.
 * @param {HTMLVideoElement} video
 */
function trocarPelaCapa(video) {
  const capa = document.createElement('img');
  capa.src = video.poster;
  capa.alt = `Tela de ${video.dataset.titulo}`;
  capa.className = video.className;
  capa.style.cssText = video.style.cssText; // mantém a máscara do celular
  video.replaceWith(capa);
}

/* ---------- 2. desenhos de partículas ---------- */

const SEMENTE = 11;
const PASSO = 2.6; // px entre os pontos da grade
const CHANCE_LARANJA = 0.0025;
const MARGEM_VISIVEL = '40px'; // começa a animar um pouco antes de aparecer
const LONGE = -999; // posição do mouse antes de ele se mexer

// física das partículas
const RAIO_MOUSE = 38; // px em que as partículas fogem do mouse
const MOLA = 0.035; // força que puxa até a casa
const ATRITO = 0.84;
const FORCA_FUGA = 2.2;
const RESPIRACAO = 1.4; // px

let semente = SEMENTE;

/**
 * Próximo número "aleatório" de uma sequência fixa (gerador de Lehmer):
 * com a mesma semente, o desenho sai sempre igual.
 * @returns {number} entre 0 e 1
 */
const aleatorio = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

/**
 * Um desenho pontilhado da página.
 * @typedef {object} Quadro
 * @property {HTMLCanvasElement} canvas
 * @property {CanvasRenderingContext2D} [ctx] existe depois de prepararQuadro
 * @property {(x: number, y: number) => number} desenho função de js/modules/desenhos.js
 * @property {number} [largura] em px
 * @property {number} [altura] em px
 * @property {boolean} visivel está na tela
 * @property {boolean} novo ainda não apareceu na tela
 * @property {object[]} pontos criados por criarPonto
 * @property {number} mouseX posição do mouse dentro do canvas, em px
 * @property {number} mouseY
 */

/** @type {Quadro[]} */
let quadros = [];

/**
 * Escolhe a cor de um ponto: azul-claro a branco conforme o brilho e,
 * raramente, laranja.
 * @param {number} brilho de 0 a 1
 * @returns {string} cor CSS
 */
function corDoPonto(brilho) {
  if (aleatorio() < CHANCE_LARANJA) {
    return LARANJA;
  }
  const intensidade = Math.min(1, brilho * 1.15);
  return `rgb(${Math.round(70 + intensidade * 185)},${Math.round(140 + intensidade * 115)},${Math.round(205 + intensidade * 50)})`;
}

/**
 * Cria um ponto que mora em (casaX, casaY) e começa espalhado perto do centro.
 * @param {number} casaX posição final, em px
 * @param {number} casaY posição final, em px
 * @param {number} brilho de 0 a 1; define tamanho e cor
 * @param {number} largura largura do canvas, em px
 * @param {number} altura altura do canvas, em px
 * @returns {object} casa, posição (x, y), velocidade (vx, vy), raio, cor e
 *   fase e vel da "respiração"
 */
function criarPonto(casaX, casaY, brilho, largura, altura) {
  const angulo = aleatorio() * Math.PI * 2;
  const distancia = 40 + aleatorio() * 90;
  return {
    casaX,
    casaY,
    x: largura / 2 + Math.cos(angulo) * distancia,
    y: altura / 2 + Math.sin(angulo) * distancia,
    vx: 0,
    vy: 0,
    raio: (0.45 + brilho * 0.75) * PASSO * 0.5 * (0.7 + aleatorio() * 0.5),
    fase: aleatorio() * Math.PI * 2,
    vel: 0.6 + aleatorio() * 0.8,
    cor: corDoPonto(brilho),
  };
}

/**
 * Percorre o canvas numa grade e cria um ponto onde o desenho tem brilho.
 * @param {(x: number, y: number) => number} desenho função de js/modules/desenhos.js
 * @param {number} largura largura do canvas, em px
 * @param {number} altura altura do canvas, em px
 * @returns {object[]} pontos feitos por criarPonto
 */
function criarPontos(desenho, largura, altura) {
  const escala = Math.min(largura, altura) / 2;
  const pontos = [];
  semente = SEMENTE;
  for (let y = 0; y < altura; y += PASSO) {
    for (let x = 0; x < largura; x += PASSO) {
      const casaX = x + (aleatorio() - 0.5) * PASSO;
      const casaY = y + (aleatorio() - 0.5) * PASSO;
      const brilho = desenho((casaX - largura / 2) / escala, -(casaY - altura / 2) / escala);
      if (brilho >= 0) {
        pontos.push(criarPonto(casaX, casaY, brilho, largura, altura));
      }
    }
  }
  return pontos;
}

/**
 * Ajusta um quadro ao tamanho atual do canvas e recria os pontos.
 * Não faz nada se o canvas estiver escondido (celular).
 * @param {Quadro} quadro
 */
function prepararQuadro(quadro) {
  const { clientWidth: largura, clientHeight: altura } = quadro.canvas;
  if (!largura || !altura) {
    return;
  }
  quadro.ctx = ajustarCanvas(quadro.canvas, largura, altura, densidade());
  quadro.largura = largura;
  quadro.altura = altura;
  quadro.pontos = criarPontos(quadro.desenho, largura, altura);

  // Se o desenho já tinha aparecido (ex.: redimensionou a janela), não remonta.
  if (!quadro.novo) {
    quadro.pontos.forEach((ponto) => {
      ponto.x = ponto.casaX;
      ponto.y = ponto.casaY;
    });
  }
  if (menosMovimento) {
    pintar(quadro);
  }
}

/**
 * Desenha os pontos do quadro onde eles estão agora (ou já na casa, para
 * quem pediu menos animação).
 * @param {Quadro} quadro
 */
function pintar(quadro) {
  const ctx = quadro.ctx;
  if (!ctx) {
    return;
  }
  ctx.clearRect(0, 0, quadro.largura, quadro.altura);
  let ultimaCor = '';
  for (const ponto of quadro.pontos) {
    if (ponto.cor !== ultimaCor) {
      ctx.fillStyle = ultimaCor = ponto.cor;
    }
    ctx.beginPath();
    ctx.arc(
      menosMovimento ? ponto.casaX : ponto.x,
      menosMovimento ? ponto.casaY : ponto.y,
      ponto.raio,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
}

/**
 * Um passo da física (mola até a casa + "respiração" + fuga do mouse),
 * seguido do desenho.
 * @param {Quadro} quadro
 * @param {number} tempo momento do quadro, em ms
 */
function animar(quadro, tempo) {
  for (const ponto of quadro.pontos) {
    const alvoX = ponto.casaX + Math.sin((tempo / 1100) * ponto.vel + ponto.fase) * RESPIRACAO;
    const alvoY = ponto.casaY + Math.cos((tempo / 1300) * ponto.vel + ponto.fase) * RESPIRACAO;
    ponto.vx += (alvoX - ponto.x) * MOLA;
    ponto.vy += (alvoY - ponto.y) * MOLA;

    const dx = ponto.x - quadro.mouseX;
    const dy = ponto.y - quadro.mouseY;
    const distancia = Math.hypot(dx, dy);
    if (distancia < RAIO_MOUSE && distancia > 0) {
      const forca = (1 - distancia / RAIO_MOUSE) * FORCA_FUGA;
      ponto.vx += (dx / distancia) * forca;
      ponto.vy += (dy / distancia) * forca;
    }
    ponto.vx *= ATRITO;
    ponto.vy *= ATRITO;
    ponto.x += ponto.vx;
    ponto.y += ponto.vy;
  }
  pintar(quadro);
}

/** Marca quais desenhos estão na tela: só esses são animados. */
function observarDesenhos() {
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        const quadro = quadros.find((item) => item.canvas === entrada.target);
        quadro.visivel = entrada.isIntersecting;
        if (quadro.visivel) {
          quadro.novo = false;
        }
      });
    },
    { rootMargin: MARGEM_VISIVEL },
  );
  quadros.forEach((quadro) => observador.observe(quadro.canvas));
}

/** Guarda a posição do mouse em cada desenho visível. */
function seguirMouse() {
  addEventListener(
    'pointermove',
    (evento) => {
      const visiveis = quadros.filter((quadro) => quadro.visivel);
      for (const quadro of visiveis) {
        const caixa = quadro.canvas.getBoundingClientRect();
        quadro.mouseX = evento.clientX - caixa.left;
        quadro.mouseY = evento.clientY - caixa.top;
      }
    },
    { passive: true },
  );
}

/**
 * Anima os desenhos visíveis e pede o próximo quadro.
 * @param {number} tempo momento do quadro, em ms
 */
function animarDesenhos(tempo) {
  for (const quadro of quadros) {
    if (quadro.visivel) {
      animar(quadro, tempo);
    }
  }
  requestAnimationFrame(animarDesenhos);
}

/** Liga os desenhos pontilhados. Chame depois de montarProjetos. */
export function iniciarDesenhos() {
  quadros = $$('.desenho canvas').map((canvas) => ({
    canvas,
    desenho: desenhos[canvas.dataset.desenho],
    visivel: false,
    novo: true, // ainda não apareceu na tela
    pontos: [],
    mouseX: LONGE,
    mouseY: LONGE,
  }));
  const preparar = () => quadros.forEach(prepararQuadro);

  observarDesenhos();
  if (temMouse) {
    seguirMouse();
  }
  preparar();
  document.fonts.ready.then(preparar);
  aoRedimensionar((mudouLargura) => {
    if (mudouLargura) {
      preparar();
    }
  });
  if (!menosMovimento) {
    requestAnimationFrame(animarDesenhos);
  }
}

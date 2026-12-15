/*
 * Tudo que acontece ao rolar a página:
 *  1. elementos com a classe .revelar aparecem subindo e saindo do desfoque;
 *  2. rolagem suave com inércia na roda do mouse (só no computador);
 *  3. parallax leve nos desenhos pontilhados dos projetos.
 */
import { $, $$, menosMovimento, temMouse } from './util.js';

/* ---------- 1. aparecer ao rolar ---------- */

const ATRASO_INICIAL = 0.05; // s até o primeiro item do início aparecer
const ATRASO_CASCATA = 0.1; // s entre um item do início e o próximo
const PARTE_VISIVEL = 0.12; // fração do item na tela para ele aparecer
const LIMITE_REVELAR = 0.92; // fração da altura da tela usada na conferência

/**
 * Revela cada item quando ele entra na tela, uma única vez.
 * @param {HTMLElement[]} itens elementos .revelar
 */
function revelarAoEntrar(itens) {
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('ativo');
          observador.unobserve(entrada.target);
        }
      });
    },
    { threshold: PARTE_VISIVEL },
  );
  itens.forEach((item) => observador.observe(item));
}

/**
 * Reserva do observador: confere na rolagem (no máximo uma vez por quadro)
 * quem já está na tela. Em alguns navegadores dentro de iframes o observador
 * avisa atrasado e a seção demorava a aparecer.
 * @param {HTMLElement[]} itens elementos .revelar
 */
function revelarAoRolar(itens) {
  let agendado = false;

  const conferir = () => {
    agendado = false;
    const escondidos = itens.filter((item) => !item.classList.contains('ativo'));
    for (const item of escondidos) {
      const caixa = item.getBoundingClientRect();
      if (caixa.top < innerHeight * LIMITE_REVELAR && caixa.bottom > 0) {
        item.classList.add('ativo');
      }
    }
  };
  const agendar = () => {
    if (!agendado) {
      agendado = true;
      requestAnimationFrame(conferir);
    }
  };
  addEventListener('scroll', agendar, { passive: true });
}

/** Liga a animação de entrada em todos os elementos .revelar da página. */
function iniciarRevelar() {
  const itens = $$('.revelar');

  // No início os itens entram um depois do outro (efeito cascata).
  itens.forEach((item, i) => {
    if (item.closest('.inicio')) {
      item.style.transitionDelay = `${ATRASO_INICIAL + i * ATRASO_CASCATA}s`;
    }
  });
  revelarAoEntrar(itens);
  revelarAoRolar(itens);

  // Avisa o js/preparar.js que a animação está ligada.
  document.documentElement.classList.add('revelar-pronto');
}

/* ---------- 2. rolagem suave com inércia ---------- */

const ESPACO_DO_MENU = 96; // px: deixa a seção um pouco abaixo do menu fixo
const SUAVIDADE = 0.085; // parte do caminho que a rolagem anda por quadro
const CHEGOU = 0.5; // px que faltam para considerar a rolagem terminada
const PX_POR_LINHA = 40; // o Firefox mede a roda do mouse em linhas

const rolagem = {
  alvo: 0, // px: para onde queremos ir
  atual: 0, // px: onde estamos
  rodando: false,
};

/** Se a animação está parada, parte da posição real da página. */
function sincronizarRolagem() {
  if (!rolagem.rodando) {
    rolagem.alvo = rolagem.atual = scrollY;
  }
}

/** Um quadro da rolagem: anda parte do que falta, então começa rápido e freia. */
function passoDaRolagem() {
  rolagem.atual += (rolagem.alvo - rolagem.atual) * SUAVIDADE;
  if (Math.abs(rolagem.alvo - rolagem.atual) < CHEGOU) {
    rolagem.atual = rolagem.alvo;
    rolagem.rodando = false;
  }
  scrollTo(0, rolagem.atual);
  if (rolagem.rodando) {
    requestAnimationFrame(passoDaRolagem);
  }
}

/**
 * Rola suavemente até uma posição, sem passar do começo nem do fim da página.
 * @param {number} posicao distância do topo, em px
 */
function rolarAte(posicao) {
  const fim = document.documentElement.scrollHeight - innerHeight;
  rolagem.alvo = Math.max(0, Math.min(fim, posicao));
  if (!rolagem.rodando) {
    rolagem.rodando = true;
    requestAnimationFrame(passoDaRolagem);
  }
}

/**
 * Troca a rolagem padrão da roda do mouse pela suave.
 * @param {WheelEvent} evento
 */
function aoGirarRoda(evento) {
  // Ctrl + roda é zoom; dentro do pop-up deixa a rolagem normal.
  if (evento.ctrlKey || evento.target.closest('.popup')) {
    return;
  }
  evento.preventDefault();
  sincronizarRolagem();
  const unidade = evento.deltaMode === WheelEvent.DOM_DELTA_LINE ? PX_POR_LINHA : 1;
  rolarAte(rolagem.alvo + evento.deltaY * unidade);
}

/**
 * Completa o que o navegador faria num link interno: muda o endereço e leva
 * o foco do teclado até a seção (o próximo Tab continua a partir dela).
 * @param {HTMLElement} destino seção com id
 */
function registrarNavegacao(destino) {
  const hash = `#${destino.id}`;
  if (location.hash !== hash) {
    history.pushState(null, '', hash);
  }
  destino.setAttribute('tabindex', '-1'); // permite receber foco pelo JS
  destino.focus({ preventScroll: true });
}

/**
 * Faz os links internos (#sobre, #projetos...) usarem a rolagem suave.
 * @param {MouseEvent} evento clique em qualquer ponto da página
 */
function aoClicarLink(evento) {
  // Com tecla de atalho, a pessoa quer abrir em outra aba ou janela.
  if (evento.ctrlKey || evento.metaKey || evento.shiftKey) {
    return;
  }
  const hash = evento.target.closest('a[href^="#"]')?.getAttribute('href');
  const destino = hash?.length > 1 ? $(hash) : null;
  if (!destino) {
    return;
  }
  evento.preventDefault();
  sincronizarRolagem();
  rolarAte(destino.getBoundingClientRect().top + scrollY - ESPACO_DO_MENU);
  registrarNavegacao(destino);
}

/** Liga a rolagem suave (só com mouse e sem preferência por menos animação). */
function iniciarRolagemSuave() {
  if (!temMouse || menosMovimento) {
    return;
  }
  sincronizarRolagem();

  // Desliga o scroll-behavior:smooth do CSS para não brigar com este código.
  document.documentElement.classList.add('rolagem-suave');

  addEventListener('wheel', aoGirarRoda, { passive: false });
  // Se a página rolar por outro meio (teclado, barra), sincroniza.
  addEventListener('scroll', sincronizarRolagem, { passive: true });
  document.addEventListener('click', aoClicarLink);
}

/* ---------- 3. parallax dos desenhos ---------- */

const FORCA_PARALLAX = 60; // px

/**
 * Move os desenhos conforme a distância do projeto até o meio da tela.
 * @param {HTMLElement[]} desenhos elementos .desenho
 */
function moverDesenhos(desenhos) {
  // Primeiro lê todas as posições, depois escreve: ler e escrever
  // intercalado obriga o navegador a refazer o layout várias vezes.
  const desvios = desenhos.map((desenho) => {
    const caixa = desenho.parentElement.getBoundingClientRect();
    // -0,5 a 0,5 conforme o projeto está acima ou abaixo do meio da tela
    return (caixa.top + caixa.height / 2 - innerHeight / 2) / innerHeight;
  });
  desenhos.forEach((desenho, i) => {
    desenho.style.transform = `translateY(${(-desvios[i] * FORCA_PARALLAX).toFixed(1)}px)`;
  });
}

/** Liga o parallax (só com mouse e sem preferência por menos animação). */
function iniciarParallax() {
  // Os desenhos só aparecem no computador; no celular não há o que mover,
  // e esse cálculo a cada quadro deixava a página travada.
  if (menosMovimento || !temMouse) {
    return;
  }
  const desenhos = $$('.desenho');
  let ultimaRolagem = -1;

  const animarQuadro = () => {
    // Só recalcula quando a página rolou.
    if (scrollY !== ultimaRolagem) {
      ultimaRolagem = scrollY;
      moverDesenhos(desenhos);
    }
    requestAnimationFrame(animarQuadro);
  };
  requestAnimationFrame(animarQuadro);
}

/** Liga os três efeitos. Chame depois que todo o HTML da página estiver montado. */
export function iniciarScroll() {
  iniciarRevelar();
  iniciarRolagemSuave();
  iniciarParallax();
}

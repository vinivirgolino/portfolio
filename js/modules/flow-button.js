/*
 * Efeito "Flow Button" (Spell UI), só no computador:
 * ao passar o mouse, o fundo do botão some e aparece um contorno
 * branco tracejado que fica correndo em volta dele.
 *
 * O JS só cria o <svg> com o contorno no tamanho exato de cada botão;
 * a animação em si está no CSS (css/components.css, procure "flow").
 */
import { $$, temMouse } from './util.js';

/** Desenha o caminho de uma pílula (retângulo com pontas redondas). */
function contorno(largura, altura) {
  const w = largura, h = altura, r = h / 2;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><path d="M${r},0.5 H${w - r} A${r},${r} 0 0 1 ${w - 0.5},${r} V${h - r} A${r},${r} 0 0 1 ${w - r},${h - 0.5} H${r} A${r},${r} 0 0 1 0.5,${h - r} V${r} A${r},${r} 0 0 1 ${r},0.5 Z"/></svg>`;
}

export function iniciarFlowButton() {
  if (!temMouse) return;

  $$('.btn').forEach((botao) => {
    const camada = document.createElement('span');
    camada.className = 'flow';
    camada.setAttribute('aria-hidden', 'true');
    botao.appendChild(camada);

    const ajustar = () => { camada.innerHTML = contorno(botao.offsetWidth, botao.offsetHeight); };
    // Refaz ao passar o mouse, caso o tamanho do botão tenha mudado.
    botao.addEventListener('mouseenter', ajustar);
    ajustar();
  });
}

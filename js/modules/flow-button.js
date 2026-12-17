/*
 * Efeito "Flow Button" (Spell UI), só no computador:
 * ao passar o mouse, o fundo do botão some e aparece um contorno
 * branco tracejado que fica correndo em volta dele.
 *
 * O JS só cria o <svg> com o contorno no tamanho exato de cada botão;
 * a animação em si está no CSS (css/components.css, procure "contorno-animado").
 */
import { $$, temMouse } from './util.js';

/**
 * Desenha o contorno de uma pílula (retângulo com pontas redondas).
 * @param {number} largura em px
 * @param {number} altura em px
 * @returns {string} <svg> do tamanho pedido
 */
function contorno(largura, altura) {
  const raio = altura / 2;
  const direita = largura - raio; // onde começa a ponta da direita
  const arco = `A${raio},${raio} 0 0 1`;
  // 0.5 px para dentro: metade da espessura da linha
  const caminho = [
    `M${raio},0.5 H${direita}`,
    `${arco} ${largura - 0.5},${raio} V${altura - raio}`,
    `${arco} ${direita},${altura - 0.5} H${raio}`,
    `${arco} 0.5,${altura - raio} V${raio}`,
    `${arco} ${raio},0.5 Z`,
  ].join(' ');
  return `<svg viewBox="0 0 ${largura} ${altura}" preserveAspectRatio="none"><path d="${caminho}"/></svg>`;
}

/** Põe o contorno animado em todos os .botao. Só faz efeito com mouse. */
export function iniciarFlowButton() {
  if (!temMouse) {
    return;
  }

  $$('.botao').forEach((botao) => {
    const camada = document.createElement('span');
    camada.className = 'contorno-animado';
    camada.setAttribute('aria-hidden', 'true');
    botao.appendChild(camada);

    const ajustar = () => {
      camada.innerHTML = contorno(botao.offsetWidth, botao.offsetHeight);
    };
    // Desenha agora e refaz sempre que o botão muda de tamanho
    // (por exemplo, quando o texto do "Lista completa" troca para "Ver menos").
    new ResizeObserver(ajustar).observe(botao);
  });
}

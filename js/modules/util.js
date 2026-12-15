/*
 * Pequenas funções usadas por vários módulos.
 */
import { icones } from '../data/icones.js';

/** Atalhos para buscar elementos (como no jQuery). */
export const $ = (seletor) => document.querySelector(seletor);
export const $$ = (seletor) => [...document.querySelectorAll(seletor)];

/** true se a pessoa pediu ao sistema para reduzir animações. */
export const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** true em computador (mouse de verdade). No celular/tablet é false. */
export const temMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Resolução usada nos canvas (limitada a 2x para não pesar em telas 3x). */
export const densidade = () => Math.min(window.devicePixelRatio || 1, 2);

/** Devolve o <svg> do ícone de uma tecnologia, ou '' se não houver ícone. */
export function iconeSvg(nome) {
  const caminho = icones[nome];
  if (!caminho) return '';
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${caminho}"/></svg>`;
}

/*
 * Pequenas funções usadas por vários módulos.
 */
import { icones } from '../data/icones.js';

/**
 * Busca o primeiro elemento que combina com o seletor.
 * @param {string} seletor seletor CSS
 * @returns {HTMLElement | null} null se não houver
 */
export const $ = (seletor) => document.querySelector(seletor);

/**
 * Busca todos os elementos que combinam com o seletor.
 * @param {string} seletor seletor CSS
 * @returns {HTMLElement[]} lista vazia se não houver
 */
export const $$ = (seletor) => [...document.querySelectorAll(seletor)];

/** true se a pessoa pediu ao sistema para reduzir animações. */
export const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** true em computador (mouse de verdade). No celular/tablet é false. */
export const temMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Resolução usada nos canvas (limitada a 2x para não pesar em telas 3x).
 * @returns {number} pixels reais para cada px da tela
 */
export const densidade = () => Math.min(window.devicePixelRatio || 1, 2);

/** Laranja dos pontos raros. Igual a --laranja em css/base.css. */
export const LARANJA = '#e2643c';

/**
 * Ajusta a resolução do canvas. Isso apaga o que estava desenhado.
 * @param {HTMLCanvasElement} canvas
 * @param {number} largura em px da tela
 * @param {number} altura em px da tela
 * @param {number} dpr pixels reais para cada px da tela (veja densidade)
 * @returns {CanvasRenderingContext2D} contexto que mede em px da tela
 */
export function ajustarCanvas(canvas, largura, altura, dpr) {
  canvas.width = largura * dpr;
  canvas.height = altura * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return ctx;
}

const ESPERA_REDIMENSIONAR = 200; // ms sem mudança até recalcular

/**
 * Chama a função quando a janela para de ser redimensionada.
 * @param {(mudouLargura: boolean) => void} funcao recebe false quando só a altura
 *   mudou (no celular, a barra de endereço faz isso ao rolar)
 */
export function aoRedimensionar(funcao) {
  let espera;
  let larguraAnterior = innerWidth;
  addEventListener('resize', () => {
    clearTimeout(espera);
    espera = setTimeout(() => {
      const mudouLargura = innerWidth !== larguraAnterior;
      larguraAnterior = innerWidth;
      funcao(mudouLargura);
    }, ESPERA_REDIMENSIONAR);
  });
}

/**
 * Monta o ícone de uma tecnologia.
 * @param {string} nome nome usado em js/data/icones.js
 * @returns {string} <svg>, ou '' se não houver ícone
 */
export function iconeSvg(nome) {
  const caminho = icones[nome];
  if (!caminho) {
    return '';
  }
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${caminho}"/></svg>`;
}

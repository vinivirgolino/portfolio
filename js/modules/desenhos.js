/*
 * Desenhos pontilhados dos projetos (coluna da esquerda, só no computador).
 *
 * Cada desenho é uma função (x, y) => brilho:
 *   - x e y vão de -1 a 1 (centro = 0, y cresce para cima);
 *   - devolve um número de 0 a 1 (quanto mais alto, mais claro o ponto)
 *     ou -1 quando aquele ponto é fundo (não desenha nada).
 *
 * O "contorno cromado" imita um tubo de metal refletindo um estúdio:
 * luz forte em cima, horizonte escuro no meio e chão médio embaixo.
 * O preenchimento em pontos dá o significado de cada ícone.
 */

/* ---------- matemática de apoio ---------- */

/**
 * Transição suave de 0 a 1 entre a e b.
 * @param {number} a começo
 * @param {number} b fim
 * @param {number} x valor
 * @returns {number} 0 antes de a, 1 depois de b
 */
const suave = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Faixa suave: 1 entre a e b, caindo para 0 numa borda de largura w.
 * @param {number} x valor
 * @param {number} a começo
 * @param {number} b fim
 * @param {number} w largura da borda
 * @returns {number} de 0 a 1
 */
const faixa = (x, a, b, w) => suave(a - w, a, x) * (1 - suave(b, b + w, x));

/**
 * Brilho do "ambiente" refletido numa direção.
 * @param {number} rx direção horizontal do reflexo
 * @param {number} ry direção vertical do reflexo
 * @returns {number} brilho
 */
const ambiente = (rx, ry) =>
  0.06 +
  faixa(ry, 0.28, 0.62, 0.12) * 0.95 +
  faixa(ry, -0.7, -0.25, 0.2) * 0.4 +
  faixa(rx, 0.5, 0.8, 0.12) * 0.5 +
  faixa(ry, 0.02, 0.08, 0.03) * 0.35;

/**
 * Brilho de metal cromado.
 * @param {number} nx inclinação horizontal da superfície, de -1 a 1
 * @param {number} ny inclinação vertical da superfície, de -1 a 1
 * @returns {number} brilho, no máximo 1
 */
const cromado = (nx, ny) => {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  const rx = 2 * nz * nx;
  const ry = 2 * nz * ny;
  return Math.min(1, ambiente(rx, ry) + Math.pow(1 - nz, 3) * 0.35);
};

/*
 * "Funções de distância": dizem a que distância (x, y) está de uma forma.
 * Com elas dá para desenhar qualquer contorno com espessura fixa.
 */

/**
 * Distância de (x, y) até o segmento de reta A-B.
 * @param {number} x
 * @param {number} y
 * @param {number} ax
 * @param {number} ay
 * @param {number} bx
 * @param {number} by
 * @returns {number}
 */
const segmento = (x, y, ax, ay, bx, by) => {
  const px = x - ax,
    py = y - ay,
    dx = bx - ax,
    dy = by - ay;
  const h = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - dx * h, py - dy * h);
};

/**
 * Distância de (x, y) até uma linha com vários pontos.
 * @param {number} x
 * @param {number} y
 * @param {number[][]} pontos lista de [x, y]
 * @returns {number}
 */
const linha = (x, y, pontos) => {
  let menor = Infinity;
  for (let i = 0; i < pontos.length - 1; i++) {
    menor = Math.min(menor, segmento(x, y, ...pontos[i], ...pontos[i + 1]));
  }
  return menor;
};

/**
 * Distância de (x, y) até um retângulo de cantos arredondados.
 * @param {number} x
 * @param {number} y
 * @param {number} cx centro
 * @param {number} cy centro
 * @param {number} meiaLarg metade da largura
 * @param {number} meiaAlt metade da altura
 * @param {number} raio raio dos cantos
 * @returns {number} negativa dentro do retângulo
 */
const retangulo = (x, y, cx, cy, meiaLarg, meiaAlt, raio) => {
  const qx = Math.abs(x - cx) - meiaLarg + raio;
  const qy = Math.abs(y - cy) - meiaAlt + raio;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - raio;
};

/**
 * Diz se (x, y) está dentro do polígono.
 * @param {number} x
 * @param {number} y
 * @param {number[][]} pontos lista de [x, y]
 * @returns {boolean}
 */
const dentroDoPoligono = (x, y, pontos) => {
  let dentro = false;
  for (let i = 0, j = pontos.length - 1; i < pontos.length; j = i++) {
    const [xi, yi] = pontos[i],
      [xj, yj] = pontos[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      dentro = !dentro;
    }
  }
  return dentro;
};

/**
 * Transforma uma função de distância num "tubo" cromado.
 * @param {(x: number, y: number) => number} distancia
 * @param {number} espessura metade da largura do tubo
 * @returns {(x: number, y: number) => number} brilho de 0 a 1, ou -1 fora do tubo
 */
const tubo = (distancia, espessura) => (x, y) => {
  const d = distancia(x, y);
  if (Math.abs(d) >= espessura) {
    return -1;
  }
  const e = 0.004;
  const gx = (distancia(x + e, y) - distancia(x - e, y)) / (2 * e);
  const gy = (distancia(x, y + e) - distancia(x, y - e)) / (2 * e);
  const n = Math.hypot(gx, gy) || 1;
  const k = d / espessura;
  return cromado(((k * gx) / n) * 0.9, ((k * gy) / n) * 0.9 + 0.15);
};

/**
 * Preenchimento em grade de quadradinhos.
 * @param {number} x
 * @param {number} y
 * @param {number} c tamanho de cada quadradinho
 * @returns {number} brilho de 0 a 1, ou -1 no vão entre eles
 */
const grade = (x, y, c = 0.085) => {
  const u = ((x + 2) / c) % 1,
    v = ((y + 2) / c) % 1;
  return Math.abs(u - 0.5) < 0.36 && Math.abs(v - 0.5) < 0.36
    ? 0.55 + 0.35 * (1 - Math.hypot(x, y))
    : -1;
};

/* ---------- peças de cada desenho ---------- */

// MesclaInvest: quadro de app com linha de gráfico subindo e barras
const linhaDoGrafico = [
  [-0.44, -0.02],
  [-0.14, 0.2],
  [0.06, 0.06],
  [0.38, 0.4],
];
const quadroGrafico = tubo((x, y) => retangulo(x, y, 0, 0, 0.64, 0.64, 0.2), 0.07);
const setaGrafico = tubo(
  (x, y) =>
    Math.min(
      linha(x, y, linhaDoGrafico),
      segmento(x, y, 0.38, 0.4, 0.2, 0.42),
      segmento(x, y, 0.38, 0.4, 0.36, 0.22),
    ),
  0.05,
);

// ClimAlerta: nuvem com raio

/**
 * Distância aproximada de (x, y) até o contorno da nuvem.
 * @param {number} x
 * @param {number} y
 * @returns {number} negativa dentro da nuvem
 */
const formaNuvem = (x, y) =>
  Math.min(
    Math.hypot(x + 0.3, y - 0.3) - 0.22,
    Math.hypot(x - 0.03, y - 0.44) - 0.3,
    Math.hypot(x - 0.33, y - 0.3) - 0.21,
    retangulo(x, y, 0.01, 0.2, 0.5, 0.12, 0.12),
  );
const contornoNuvem = tubo(formaNuvem, 0.065);
const raio = [
  [0.12, 0.06],
  [-0.22, -0.34],
  [-0.03, -0.34],
  [-0.16, -0.84],
  [0.3, -0.2],
  [0.1, -0.2],
  [0.28, 0.06],
];

/* ---------- os desenhos ---------- */

export const desenhos = {
  /** Cavic Bordados: bastidor de bordado com um coração em ponto-cruz. */
  bastidor(x, y) {
    const d = Math.hypot(x, y),
      R = 0.66,
      t = 0.075;
    // aro do bastidor
    if (Math.abs(d - R) < t) {
      const k = (d - R) / t,
        a = Math.atan2(y, x);
      return cromado(k * Math.cos(a) * 0.9, k * Math.sin(a) * 0.9 + 0.15);
    }
    // parafuso no topo
    if (Math.abs(x) < 0.07 && y > 0.68 && y < 0.84) {
      return cromado(x / 0.1, 0.3);
    }
    // coração (fórmula clássica) preenchido com "X" de ponto-cruz
    const X = x / 0.36,
      Y = (y + 0.04) / 0.36 + 0.25;
    const coracao = Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y;
    if (coracao > 0 || d > R - 0.1) {
      return -1;
    }
    const c = 0.085,
      u = ((x + 1) / c) % 1,
      v = ((y + 1) / c) % 1;
    return Math.abs(u - v) < 0.17 || Math.abs(u + v - 1) < 0.17 ? 0.55 + 0.35 * (1 - d) : -1;
  },

  /** MesclaInvest: gráfico subindo. */
  grafico(x, y) {
    let v = setaGrafico(x, y);
    if (v >= 0) {
      return v;
    }
    v = quadroGrafico(x, y);
    if (v >= 0) {
      return v;
    }
    for (const [bx, topo] of [
      [-0.32, -0.22],
      [0, -0.08],
      [0.32, 0.12],
    ]) {
      if (Math.abs(x - bx) < 0.11 && y > -0.46 && y < topo && linha(x, y, linhaDoGrafico) > 0.1) {
        return grade(x, y, 0.05);
      }
    }
    return -1;
  },

  /** ClimAlerta: nuvem com raio e chuva em listras. */
  nuvem(x, y) {
    const v = contornoNuvem(x, y);
    if (v >= 0) {
      return v;
    }
    if (dentroDoPoligono(x, y, raio)) {
      return grade(x, y, 0.05);
    }
    if (formaNuvem(x, y) < -0.11) {
      return Math.abs((((x * 1.4 + y + 4) / 0.16) % 1) - 0.5) < 0.14
        ? 0.4 + 0.3 * (1 - Math.hypot(x, y))
        : -1;
    }
    return -1;
  },
};

/*
 * Ponto de entrada do site. O index.html carrega só este arquivo
 * (com type="module"), e ele chama cada parte na ordem certa.
 */
import { montarProjetos, iniciarDesenhos } from './modules/projetos.js';
import { iniciarCompetencias } from './modules/marquee.js';
import { iniciarParticulas } from './modules/particulas.js';
import { iniciarFlowButton } from './modules/flow-button.js';
import { iniciarNavbar } from './modules/navbar.js';
import { iniciarScroll } from './modules/scroll.js';
import { iniciarCopiarEmail } from './modules/copiar-email.js';

const etapas = [
  // 1. Primeiro monta o HTML que vem dos dados (projetos e competências)...
  montarProjetos,
  iniciarCompetencias,

  // 2. ...depois liga as animações e interações, que dependem desse HTML.
  iniciarParticulas,
  iniciarDesenhos,
  iniciarFlowButton,
  iniciarNavbar,
  iniciarCopiarEmail,
  iniciarScroll, // por último: precisa de todos os elementos .revelar já na página
];

// Cada etapa é isolada: se uma falhar, as outras continuam funcionando.
etapas.forEach((etapa) => {
  try {
    etapa();
  } catch (erro) {
    console.error(`Falha em ${etapa.name}:`, erro);
  }
});

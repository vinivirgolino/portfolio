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

// 1. Primeiro monta o HTML que vem dos dados (projetos e competências)...
montarProjetos();
iniciarCompetencias();

// 2. ...depois liga as animações e interações, que dependem desse HTML.
iniciarParticulas();
iniciarDesenhos();
iniciarFlowButton();
iniciarNavbar();
iniciarCopiarEmail();
iniciarScroll(); // por último: precisa de todos os elementos .rv já na página

/*
 * Links de e-mail: em vez de abrir o app de e-mail (não dá para saber qual
 * a pessoa usa), o clique copia o endereço e mostra "E-mail copiado" em
 * um aviso flutuante por alguns segundos. Sem JavaScript, o mailto: continua.
 */
import { $$ } from './util.js';

const DURACAO_AVISO = 1800; // ms

/**
 * Copia pelo método antigo, com um campo de texto invisível. É a reserva para
 * navegadores ou iframes que bloqueiam a área de transferência.
 * @param {string} texto
 * @returns {boolean} true se copiou
 */
function copiarPeloCampo(texto) {
  const campo = document.createElement('textarea');
  let copiou = false;

  campo.value = texto;
  campo.setAttribute('readonly', '');
  campo.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
  document.body.appendChild(campo);
  campo.select();
  try {
    copiou = document.execCommand('copy');
  } catch {
    copiou = false;
  }
  campo.remove();
  return copiou;
}

/**
 * Copia um texto para a área de transferência.
 * @param {string} texto
 * @returns {Promise<boolean>} true se copiou; nunca rejeita
 */
async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    return copiarPeloCampo(texto);
  }
}

/**
 * Cria o aviso "E-mail copiado", escondido, no fim da página.
 * @returns {HTMLElement} o aviso; a classe "ativo" o mostra
 */
function criarAviso() {
  const aviso = document.createElement('div');
  aviso.className = 'aviso';
  aviso.setAttribute('role', 'status');
  aviso.setAttribute('aria-live', 'polite');
  aviso.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>E-mail copiado</span>';
  document.body.appendChild(aviso);
  return aviso;
}

/** Faz todos os links mailto: da página copiarem o endereço ao clicar. */
export function iniciarCopiarEmail() {
  const links = $$('a[href^="mailto:"]');
  if (!links.length) {
    return;
  }
  const aviso = criarAviso();
  let relogio; // some com o aviso; reinicia a cada clique

  links.forEach((link) => {
    const email = link.getAttribute('href').replace('mailto:', '');
    link.setAttribute('title', 'Copiar e-mail');
    link.setAttribute('aria-label', `Copiar e-mail ${email}`);

    link.addEventListener('click', async (evento) => {
      evento.preventDefault();
      if (await copiar(email)) {
        aviso.classList.add('ativo');
        clearTimeout(relogio);
        relogio = setTimeout(() => aviso.classList.remove('ativo'), DURACAO_AVISO);
      } else {
        // Não deu para copiar: abre o app de e-mail, como um link comum.
        location.href = `mailto:${email}`;
      }
    });
  });
}

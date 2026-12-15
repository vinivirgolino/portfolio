/*
 * Links de e-mail: em vez de abrir o app de e-mail (não dá para saber qual
 * a pessoa usa), o clique copia o endereço e mostra "E-mail copiado" em
 * um aviso flutuante por alguns segundos. Sem JavaScript, o mailto: continua.
 */
const TEMPO = 1800;

async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // reserva para navegadores ou iframes que bloqueiam a área de transferência
    const t = document.createElement('textarea');
    t.value = texto;
    t.setAttribute('readonly', '');
    t.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(t);
    t.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    t.remove();
    return ok;
  }
}

function criarAviso() {
  const el = document.createElement('div');
  el.className = 'aviso';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg><span>E-mail copiado</span>';
  document.body.appendChild(el);
  return el;
}

export function iniciarCopiarEmail() {
  const links = document.querySelectorAll('a[href^="mailto:"]');
  if (!links.length) return;
  const aviso = criarAviso();
  let timer;

  links.forEach((a) => {
    const email = a.getAttribute('href').replace('mailto:', '');
    a.setAttribute('title', 'Copiar e-mail');
    a.setAttribute('aria-label', `Copiar e-mail ${email}`);

    a.addEventListener('click', async (e) => {
      e.preventDefault();
      const ok = await copiar(email);
      if (!ok) { window.location.href = `mailto:${email}`; return; }
      aviso.classList.add('on');
      clearTimeout(timer);
      timer = setTimeout(() => aviso.classList.remove('on'), TEMPO);
    });
  });
}

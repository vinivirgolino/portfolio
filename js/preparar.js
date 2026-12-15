/*
 * Roda no <head>, antes de a página ser desenhada (por isso não é módulo).
 * A classe "anima" esconde os elementos .revelar até eles entrarem na tela; sem
 * JavaScript ela nunca é posta e o conteúdo aparece normalmente.
 */
(() => {
  const ESPERA_MAXIMA = 4000; // ms
  const raiz = document.documentElement;
  raiz.classList.add('anima');

  // Se o scroll.js não ligou a animação até aqui (erro ou falha de rede),
  // mostra tudo: melhor perder o efeito do que deixar a página em branco.
  setTimeout(() => {
    if (!raiz.classList.contains('revelar-pronto')) {
      raiz.classList.remove('anima');
    }
  }, ESPERA_MAXIMA);
})();

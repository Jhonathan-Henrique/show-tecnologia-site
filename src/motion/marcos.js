// Textos que entram por marco: quando o bloco chega a ~85% da altura da tela, ganha .is-visto e a transição do CSS faz
// o resto (por tempo, nunca preso à rolagem). Uma vez visto, fica.
export function marcos() {
  const alvos = document.querySelectorAll('.marco');
  if (!('IntersectionObserver' in window)) { alvos.forEach((a) => a.classList.add('is-visto')); return; }
  const io = new IntersectionObserver((entradas) => {
    for (const e of entradas) if (e.isIntersecting) { e.target.classList.add('is-visto'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -15% 0px' });
  alvos.forEach((a) => io.observe(a));
}

// Cursor próprio (só com mouse): o ponto vai preso ao mouse, o anel segue com atraso e cresce sobre o que é clicável.
// No clique, um anel se abre e some: o "ping" da marca.
import gsap from 'gsap';

export function cursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const raiz = document.querySelector('.cursor');
  const anel = raiz.querySelector('.cursor__anel');
  const ponto = raiz.querySelector('.cursor__ponto');
  const html = document.documentElement;
  let x = -100, y = -100, ax = -100, ay = -100, ligado = false;

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY;
    if (!ligado) { ligado = true; ax = x; ay = y; html.classList.add('tem-mouse'); }
    raiz.classList.remove('is-fora');
    const alvo = e.target.closest?.('a, button, [data-cursor]');
    raiz.classList.toggle('is-link', !!alvo);
  }, { passive: true });
  html.addEventListener('pointerleave', () => raiz.classList.add('is-fora'));
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    const onda = document.createElement('span');
    onda.className = 'cursor__ping';
    onda.style.left = `${x}px`; onda.style.top = `${y}px`;
    raiz.append(onda);
    onda.addEventListener('animationend', () => onda.remove());
  });

  gsap.ticker.add((t, dms) => {
    const k = 1 - Math.exp(-(dms / 1000) * 16);
    ax += (x - ax) * k; ay += (y - ay) * k;
    ponto.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    anel.style.transform = `translate3d(${ax}px, ${ay}px, 0)`;
  });
}

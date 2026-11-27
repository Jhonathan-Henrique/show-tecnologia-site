// Lenis no relógio do GSAP, com a rolagem bem solta (assenta em ~1 s depois do gesto). Sem Lenis com movimento
// reduzido. No toque, a rolagem é a nativa do aparelho.
import gsap from 'gsap';
import Lenis from 'lenis';

export const REDUZIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function criarScroll() {
  if (REDUZIDO) return null;
  const lenis = new Lenis({ lerp: 0.068, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

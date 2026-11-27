// A abertura é o carregamento de verdade: o número segue os bytes das formas e as fontes, com uma curva mínima (~2 s)
// para não piscar. Ela não reage à rolagem. No fim, "PING 100%" se recolhe num ponto, o ponto dá um ping (um anel que
// se abre até a borda da tela) e, nesse instante, a nuvem começa a se juntar no satélite.
import gsap from 'gsap';

const CURVA_MIN = 2.1; // segundos até o número poder chegar a 100

export function criarAbertura() {
  const raiz = document.querySelector('.abertura');
  const texto = raiz.querySelector('.abertura__texto');
  const pct = raiz.querySelector('.abertura__pct');
  const ponto = raiz.querySelector('.abertura__ponto');
  const onda = raiz.querySelector('.abertura__onda');

  let real = 0, mostrado = 0, pronto;
  const chegou100 = new Promise((r) => { pronto = r; });
  const t0 = performance.now();
  function passo() {
    const t = Math.min(1, (performance.now() - t0) / 1000 / CURVA_MIN);
    const teto = 1 - (1 - t) ** 2; // a curva mínima: sobe rápido e desacelera
    const alvo = Math.min(real, teto);
    mostrado += (alvo - mostrado) * 0.2;
    if (alvo >= 1 && mostrado > 0.996) {
      pct.textContent = '100%';
      pronto();
      return;
    }
    pct.textContent = `${Math.floor(mostrado * 100)}%`;
    requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);

  return {
    chegou100,
    // ?pronto e movimento reduzido: some sem coreografia
    pular() { raiz.classList.add('is-fim', 'is-saiu'); },
    progresso(p) { real = Math.max(real, Math.min(1, p)); },
    sair({ aoPing, aoFim }) {
      const diag = Math.hypot(innerWidth, innerHeight);
      const tl = gsap.timeline({ onComplete: () => { raiz.classList.add('is-saiu'); aoFim?.(); } });
      // o anel cresce em largura (não em escala) para o fio continuar fino até a borda da tela
      tl.to(texto, { scaleX: 0.04, opacity: 0, duration: 0.5, ease: 'power3.in' }, 0.15)
        .fromTo(ponto, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.28, ease: 'back.out(2.2)' }, 0.6)
        .add(() => { raiz.classList.add('is-fim'); aoPing?.(); }, 0.88)
        .fromTo(onda, { width: 10, height: 10, opacity: 0.95 }, { width: diag, height: diag, opacity: 0, duration: 1.6, ease: 'power2.out' }, 0.88)
        .to(ponto, { scale: 0, opacity: 0, duration: 0.6, ease: 'power2.in' }, 1.05)
        .set(raiz, { pointerEvents: 'none' }, 0.9);
      return tl;
    },
  };
}

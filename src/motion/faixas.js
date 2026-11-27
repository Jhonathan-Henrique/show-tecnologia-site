// As faixas do fecho: cada uma corre sozinha num sentido; com o mouse por cima, desacelera até quase parar e volta ao
// soltar. O conjunto de palavras se repete até passar da largura da tela e depois é duplicado: a volta nunca tem emenda
// nem buraco, em qualquer largura.
import gsap from 'gsap';

export function faixas({ reduzido }) {
  document.querySelectorAll('.faixa').forEach((faixa, k) => {
    const trilho = faixa.querySelector('.faixa__trilho');
    const original = trilho.innerHTML;
    const sentido = Number(faixa.dataset.sentido) || 1;
    const vel = 46 + k * 7; // px por segundo
    let escala = 1, alvo = 1, metade = 0, px = 0;

    function montar() {
      let conjunto = original;
      trilho.innerHTML = conjunto;
      for (let i = 0; i < 8 && trilho.scrollWidth < innerWidth * 1.15; i++) {
        conjunto += original;
        trilho.innerHTML = conjunto;
      }
      trilho.innerHTML = conjunto + conjunto;
      metade = trilho.scrollWidth / 2;
      px = sentido > 0 ? 0 : -metade;
    }
    montar();
    let largura = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== largura) { largura = innerWidth; montar(); } });

    faixa.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') alvo = 0.18; });
    faixa.addEventListener('pointerleave', () => { alvo = 1; });
    if (reduzido) return;
    gsap.ticker.add((t, dms) => {
      const dt = dms / 1000;
      escala += (alvo - escala) * (1 - Math.exp(-dt * 4));
      px -= sentido * vel * escala * dt;
      if (px <= -metade) px += metade;
      if (px > 0) px -= metade;
      trilho.style.transform = `translate3d(${px}px, 0, 0)`;
    });
  });
}

// Ping. O CSS não entra por aqui: vem em <link> no index.html (importado pelo JS, a página apareceria crua).
window.__pingViva = true; // avisa a trava do index.html que o JS subiu
import gsap from 'gsap';
import { criarScroll, REDUZIDO } from './motion/smooth.js';
import { criarGuia } from './motion/guia.js';
import { scrollbar } from './motion/scrollbar.js';
import { marcos } from './motion/marcos.js';
import { cursor } from './motion/cursor.js';
import { faixas } from './motion/faixas.js';
import { criarAbertura } from './motion/abertura.js';
import { baixarFormas, formaDeTexto } from './gl/formas.js';

const html = document.documentElement;
const celular = matchMedia('(max-width: 760px)').matches;
// ?pronto (ou movimento reduzido): a página abre montada, sem a coreografia da abertura (o download continua igual)
const PRONTO = REDUZIDO || new URLSearchParams(location.search).has('pronto');
const lenis = criarScroll();
lenis?.stop();
criarGuia({ lenis });
scrollbar({ lenis });
cursor();
faixas({ reduzido: REDUZIDO });

// links internos: a rolagem leva até a seção (a nuvem corre atrás, com o próprio teto de velocidade)
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const alvo = document.querySelector(a.getAttribute('href'));
    if (!alvo) return;
    e.preventDefault();
    // no toque a rolagem é a nativa (o Lenis não conduz o dedo): o link usa a do navegador
    if (lenis && !matchMedia('(hover: none)').matches) lenis.scrollTo(alvo, { duration: 1.8 });
    else alvo.scrollIntoView({ behavior: REDUZIDO ? 'auto' : 'smooth' });
  });
});

const abertura = criarAbertura();

// sem WebGL (ou com erro), a página aparece inteira, sem a nuvem
function semNuvem(erro) {
  if (erro) console.warn('Ping: sem a nuvem 3D.', erro);
  html.classList.remove('js');
  html.classList.add('sem-nuvem');
  lenis?.start();
}

async function iniciar() {
  const fontes = Promise.all([
    document.fonts.load('600 100px "Barlow Condensed"'),
    document.fonts.load('300 20px Barlow'),
    document.fonts.load('400 18px Barlow'),
  ]).catch(() => {});
  const [formas, { criarEspaco }, { criarRoteiro }] = await Promise.all([
    baixarFormas({ celular, aoProgresso: (p) => abertura.progresso(p * 0.94) }),
    import('./gl/espaco.js'),
    import('./motion/roteiro.js'),
  ]);
  await fontes;
  // a última forma: o nome da marca em pontos, com a fonte dos títulos
  const palco = document.querySelector('.rodape__palco');
  formas.push({ nome: 'marca', pontos: formaDeTexto(palco?.dataset.texto || 'PING', formas[0].pontos.length / 3) });

  const canvas = document.querySelector('.espaco');
  const espaco = criarEspaco(canvas, formas, { celular, reduzido: REDUZIDO });
  const roteiro = criarRoteiro({ espaco, celular, lenis, formas, reduzido: REDUZIDO });
  const e = espaco.estado;
  e.acende = 0; e.espalha = 1; e.camZ = roteiro.config.camZ + 28;

  let tempo = 0;
  gsap.ticker.add((t, dms) => {
    const dt = Math.min(dms / 1000, 1 / 20);
    tempo += dt;
    roteiro.quadro(dt, tempo);
    espaco.quadro(dt);
  });
  // shaders compilados sem travar a página; o primeiro quadro sai ainda atrás da abertura
  await espaco.compilar();
  espaco.quadro(1 / 60);
  abertura.progresso(1);

  let espera;
  const remedir = () => { clearTimeout(espera); espera = setTimeout(() => { espaco.medir(); roteiro.medir(); }, 120); };
  addEventListener('resize', remedir);
  new ResizeObserver(remedir).observe(document.body);
  window.__ping = { espaco, roteiro, lenis }; // para conferir pelo console e pelos scripts de gravação

  await abertura.chegou100;
  marcos();
  if (PRONTO) {
    abertura.pular();
    Object.assign(e, { acende: 1, espalha: 0, camZ: roteiro.config.camZ });
    document.querySelector('.hero')?.classList.add('is-visto');
    document.querySelector('.topo')?.classList.add('is-visto');
    lenis?.start();
    return;
  }
  abertura.sair({
    aoPing() {
      // a nuvem se junta no satélite enquanto a câmera chega de longe
      gsap.to(e, { acende: 1, duration: 2.4, ease: 'power2.out' });
      gsap.to(e, { espalha: 0, duration: 3.4, ease: 'power3.out' });
      gsap.to(e, { camZ: roteiro.config.camZ, duration: 3.8, ease: 'power3.out' });
      gsap.delayedCall(1.0, () => {
        document.querySelector('.hero')?.classList.add('is-visto');
        document.querySelector('.topo')?.classList.add('is-visto');
      });
      gsap.delayedCall(1.6, () => lenis?.start());
    },
  });
}

iniciar().catch(semNuvem);

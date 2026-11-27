// O roteiro da nuvem: cada seção com data-forma tem a sua forma e o seu lugar na tela. A forma fica montada enquanto o
// texto da seção passa pelo meio da tela; entre uma seção e a outra a nuvem troca de forma (e explode no meio da troca).
// A rolagem dá a posição-alvo do "filme" (0 = primeira forma, 1 = segunda...); o filme corre atrás dela com teto de
// velocidade, então um gesto forte nunca pula uma troca.
import * as THREE from 'three';

// Lugar de cada forma: posição e giro do objeto (mundo; a câmera olha para 0, 0, 0) e tamanho (a forma vem no raio 1).
// `onda` é a força da explosão na troca que CHEGA nesta forma; `flutua`, quanto o objeto balança; `paralaxe`, quanto a
// câmera gira com o mouse (1 é o padrão). A palavra do rodapé gira e balança pouco: a linha legal fica logo acima dela.
const CENAS = {
  desktop: {
    camZ: 9.6,
    satelite: { pos: [2.75, 0.05, 0], rot: [0.2, 0.5, 0.42], escala: 5.55 },
    terra: { pos: [-3.35, -0.1, 0], rot: [-0.22, 0.62, 0.08], escala: 3.95, onda: 1 },
    carro: { pos: [3.6, -0.45, 0], rot: [0.16, -1.0, 0], escala: 4.1, onda: 1 },
    caminhao: { pos: [-3.45, -0.45, -0.4], rot: [0.22, 1.1, 0], escala: 4.3, onda: 0.85 },
    pino: { pos: [0, -1.1, 0], rot: [0.34, 0, 0], escala: 3.1, onda: 1 },
    marca: { pos: [0, -2.05, 0], rot: [0.1, 0, 0], escala: 6.5, onda: 0.75, flutua: 0.3, paralaxe: 0.2 },
  },
  // celular: o objeto mora na parte de cima da tela e o texto no pé (como o hero); a forma assenta enquanto o texto
  // da seção ainda está na metade de baixo
  celular: {
    camZ: 12.5,
    faixa: [0.9, 0.52],
    satelite: { pos: [0.2, 2.5, 0], rot: [0.28, 0.55, 0.55], escala: 3.25 },
    terra: { pos: [0, 2.8, 0], rot: [-0.22, 0.62, 0.08], escala: 2.55, onda: 1 },
    carro: { pos: [0, 2.95, 0], rot: [0.3, -0.95, 0], escala: 2.55, onda: 1 },
    caminhao: { pos: [0, 2.9, 0], rot: [0.24, 1.1, 0], escala: 2.5, onda: 0.85 },
    pino: { pos: [0, 0.9, 0], rot: [0.34, 0, 0], escala: 2.15, onda: 1 },
    marca: { pos: [0, -4.3, 0], rot: [0.06, 0, 0], escala: 2.75, onda: 0.75, flutua: 0.3, paralaxe: 0.2 },
  },
};
const VMAX = 0.8;     // trocas por segundo no máximo (rolagem comum)
const VMAX_LONGE = 2.6; // quando a rolagem está muito à frente (link do menu, arrastar a barra)

const facil = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2); // easeInOutCubic

export function criarRoteiro({ espaco, celular, lenis, formas, reduzido = false }) {
  const config = CENAS[celular ? 'celular' : 'desktop'];
  const secoes = [...document.querySelectorAll('[data-forma]')];
  const indice = Object.fromEntries(formas.map((f, i) => [f.nome, i]));
  const cenas = secoes.map((s) => {
    const nome = s.dataset.forma;
    const c = config[nome];
    return { nome, forma: indice[nome], ancora: s.querySelector('[data-ancora]') || s, ...c };
  });

  // faixas de rolagem em que cada forma fica montada
  let faixas = [];
  function medir() {
    const vh = innerHeight;
    const y = lenis ? lenis.scroll : scrollY;
    faixas = cenas.map((c, k) => {
      const r = c.ancora.getBoundingClientRect();
      const meio = r.top + y + r.height / 2;
      const [fIni, fFim] = config.faixa ?? [0.72, 0.3];
      const ini = k === 0 ? -Infinity : meio - vh * fIni;
      const fim = k === cenas.length - 1 ? Infinity : meio - vh * fFim;
      return [ini, fim];
    });
  }

  function alvoDe(y) {
    for (let k = 0; k < faixas.length; k++) {
      const [ini, fim] = faixas[k];
      if (y <= fim) {
        if (y >= ini || k === 0) return k;
        const antes = faixas[k - 1][1];
        return k - 1 + Math.min(1, Math.max(0, (y - antes) / (ini - antes)));
      }
    }
    return faixas.length - 1;
  }

  const e = espaco.estado;
  let atual = 0, alvo = 0, giroEstrelas = 0;
  const posA = new THREE.Vector3(), posB = new THREE.Vector3();

  function quadro(dt, tempo) {
    const y = lenis ? lenis.scroll : scrollY;
    alvo = alvoDe(y);
    const dif = alvo - atual;
    const lim = (Math.abs(dif) > 1.2 ? VMAX_LONGE : VMAX) * dt;
    atual += Math.max(-lim, Math.min(lim, dif * (1 - Math.exp(-dt * 4.5))));
    if (Math.abs(alvo - atual) < 1e-4) atual = alvo;

    const ultimo = cenas.length - 1;
    const i = Math.min(ultimo - 1, Math.max(0, Math.floor(atual)));
    const m = Math.min(1, Math.max(0, atual - i));
    const A = cenas[i], B = cenas[i + 1];
    const f = facil(m);

    // movimento reduzido: a troca vira só a mistura das formas, sem explosão nem flutuação
    e.de = A.forma; e.para = B.forma; e.mistura = m; e.onda = reduzido ? 0 : (B.onda ?? 1);
    e.escalaDe = A.escala; e.escalaPara = B.escala;
    posA.fromArray(A.pos); posB.fromArray(B.pos);
    e.pos.lerpVectors(posA, posB, f);
    // o objeto flutua solto no espaço: posição e ângulo oscilam em ritmos lentos que não se repetem juntos (a palavra do
    // rodapé flutua menos, para continuar legível)
    const fl = reduzido ? 0 : (A.flutua ?? 1) + ((B.flutua ?? 1) - (A.flutua ?? 1)) * f;
    e.paralaxe = reduzido ? 0 : (A.paralaxe ?? 1) + ((B.paralaxe ?? 1) - (A.paralaxe ?? 1)) * f;
    e.pos.x += (Math.sin(tempo * 0.23 + 1.3) * 0.24) * fl;
    e.pos.y += (Math.sin(tempo * 0.37) * 0.3 + Math.sin(tempo * 0.71 + 0.4) * 0.06) * fl;
    e.pos.z += Math.sin(tempo * 0.19 + 2.1) * 0.4 * fl;
    e.rot.set(
      A.rot[0] + (B.rot[0] - A.rot[0]) * f + Math.sin(tempo * 0.29) * 0.13 * fl,
      A.rot[1] + (B.rot[1] - A.rot[1]) * f + Math.sin(tempo * 0.21 + 0.8) * 0.27 * fl,
      A.rot[2] + (B.rot[2] - A.rot[2]) * f + Math.sin(tempo * 0.33 + 1.7) * 0.1 * fl,
    );

    // as estrelas giram com a página inteira (uma volta lenta do começo ao fim)
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    giroEstrelas += ((y / max) * 1.15 - giroEstrelas) * (1 - Math.exp(-dt * 3));
    e.giroEstrelas = giroEstrelas;
  }

  medir();
  atual = alvo = alvoDe(lenis ? lenis.scroll : scrollY);
  e.camZ = config.camZ;
  return { quadro, medir, config, cenas, get atual() { return atual; } };
}

// O palco 3D: renderizador, câmera, a nuvem, as estrelas e o passe de tela. Quem diz em que forma a nuvem está e onde
// ela fica é o roteiro (motion/roteiro.js); aqui só se desenha, se acompanha a mão e a câmera segue o mouse.
// No celular: DPR até 1,5, sem o passe de tela (desenha direto no canvas) e a câmera girando sozinha, devagar.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { criarNuvem } from './nuvem.js';
import { criarEstrelas } from './estrelas.js';
import { TELA } from './tela.js';

const cssCor = (nome) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim();

export function criarEspaco(canvas, formas, { celular, reduzido = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  const dprMax = celular ? 1.5 : 2;
  // lente aberta (56°) e câmera mais perto: a perspectiva pesa mais (o que está perto cresce, o fundo foge)
  const camera = new THREE.PerspectiveCamera(56, 1, 0.1, 200);
  const cena = new THREE.Scene();

  const nuvem = criarNuvem(formas, { pontos: formas[0].pontos.length / 3 });
  // no celular o objeto fica atrás do texto em parte da rolagem: um pouco mais apagado
  nuvem.uniforms.uOpacidade.value = celular ? 0.82 : 1;
  const estrelas = criarEstrelas({ quantas: celular ? 700 : 1500 });
  cena.add(estrelas.objeto, nuvem.objeto);

  // passe de tela só no desktop; no celular a cena vai direto para o canvas
  const tela = new ShaderPass(TELA);
  let composer = null;
  if (!celular) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(cena, camera));
    composer.addPass(tela);
    composer.addPass(new OutputPass());
  }

  // cores da paleta (as mesmas variáveis do CSS; ?tema= troca as duas coisas juntas)
  function lerCores() {
    // com o passe de tela, o fundo é somado nele: a cor de limpeza passa por uma conversão a mais no render target e
    // clareava o preto. Sem o passe (celular), a limpeza já sai na cor certa.
    if (composer) renderer.setClearColor(0x000000, 1);
    else renderer.setClearColor(new THREE.Color(cssCor('--fundo')), 1);
    tela.uniforms.uFundo.value.set(cssCor('--fundo'));
    nuvem.uniforms.uSegunda.value.set(cssCor('--segunda'));
    nuvem.uniforms.uDestaque.value.set(cssCor('--destaque'));
    nuvem.uniforms.uBrilho.value.set(cssCor('--brilho'));
    estrelas.uniforms.uEstrela.value.set(cssCor('--estrela'));
    estrelas.uniforms.uSegunda.value.copy(nuvem.uniforms.uSegunda.value);
    estrelas.uniforms.uDestaque.value.copy(nuvem.uniforms.uDestaque.value);
    tela.uniforms.uHalo.value.set(cssCor('--destaque'));
  }
  lerCores();

  let largura = 0, altura = 0, dpr = 1;
  const toque = matchMedia('(hover: none)').matches;
  function medir() {
    const l = innerWidth, a = canvas.clientHeight || innerHeight, d = Math.min(devicePixelRatio || 1, dprMax);
    // no toque, a barra do navegador que some e volta muda só a altura: abaixo de 120 px, não refaz nada
    if (l === largura && d === dpr && (a === altura || (toque && Math.abs(a - altura) < 120))) return;
    largura = l; altura = a; dpr = d;
    renderer.setPixelRatio(dpr);
    renderer.setSize(largura, altura, false);
    composer?.setPixelRatio(dpr);
    composer?.setSize(largura, altura);
    camera.aspect = largura / altura;
    camera.updateProjectionMatrix();
    nuvem.uniforms.uPx.value = (celular ? 2.1 : 2.2) * dpr;
    estrelas.uniforms.uPx.value = 1.7 * dpr;
    tela.uniforms.uDpr.value = dpr;
    tela.uniforms.uRes.value.set(largura, altura);
  }
  medir();

  // mão e paralaxe: o mouse em -1..1, seguido com atraso
  const mouse = { x: 0, y: 0, alvoX: 0, alvoY: 0, dentro: false, mexeu: 0 };
  const temMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (temMouse) {
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      mouse.alvoX = (e.clientX / largura) * 2 - 1;
      mouse.alvoY = -(e.clientY / altura) * 2 + 1;
      mouse.dentro = true;
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { mouse.dentro = false; });
  }
  const mao = new THREE.Vector3(999, 999, 0), maoAntes = new THREE.Vector3(), maoVel = new THREE.Vector3();
  const raio = new THREE.Vector3(), alvoMao = new THREE.Vector3();
  let maoPronta = false;

  // estado que o roteiro escreve a cada quadro
  const estado = {
    de: 0, para: 1, mistura: 0, onda: 1, espalha: 0, acende: 0,
    pos: new THREE.Vector3(), rot: new THREE.Euler(), escalaDe: 1, escalaPara: 1,
    camZ: 11.5, paralaxe: reduzido ? 0 : 1, giroEstrelas: 0,
  };

  let tempo = 0;
  function quadro(dt) {
    tempo += dt;
    const u = nuvem.uniforms;

    // o mouse gira o espaço: a câmera orbita o centro da cena (até ~15° para o lado e ~8° para cima ou para baixo),
    // sempre olhando para ele, com um pouco de inclinação. Segue o mouse com atraso, então o giro tem peso.
    const k = 1 - Math.exp(-dt * 2.2);
    if (!temMouse && !reduzido) {
      // sem mouse, a câmera passeia sozinha num giro lento, para o espaço continuar parecendo 3D no celular
      mouse.alvoX = Math.sin(tempo * 0.11) * 0.55;
      mouse.alvoY = Math.sin(tempo * 0.07 + 1.2) * 0.45;
    }
    mouse.x += (mouse.alvoX - mouse.x) * k; mouse.y += (mouse.alvoY - mouse.y) * k;
    const az = mouse.x * 0.27 * estado.paralaxe, el = mouse.y * 0.15 * estado.paralaxe, r = estado.camZ;
    camera.position.set(r * Math.sin(az) * Math.cos(el), r * Math.sin(el), r * Math.cos(az) * Math.cos(el));
    camera.lookAt(0, 0, 0);
    camera.rotateZ(-mouse.x * 0.035 * estado.paralaxe);

    nuvem.usar(estado.de, estado.para);
    nuvem.objeto.position.copy(estado.pos);
    nuvem.objeto.rotation.copy(estado.rot);
    nuvem.objeto.updateMatrixWorld();
    u.uMistura.value = estado.mistura;
    u.uOnda.value = estado.onda;
    u.uEspalha.value = estado.espalha;
    u.uEscalaDe.value = estado.escalaDe;
    u.uEscalaPara.value = estado.escalaPara;
    u.uAcende.value = estado.acende;
    u.uTempo.value = tempo;
    u.uProfCentro.value = Math.max(1, camera.position.distanceTo(estado.pos));

    // a mão: raio do mouse até o plano do objeto
    if (temMouse && mouse.dentro) {
      raio.set(mouse.alvoX, mouse.alvoY, 0.5).unproject(camera).sub(camera.position).normalize();
      const t = (estado.pos.z - camera.position.z) / raio.z;
      alvoMao.copy(camera.position).addScaledVector(raio, t);
      if (!maoPronta) { mao.copy(alvoMao); maoAntes.copy(mao); maoPronta = true; }
    }
    maoAntes.copy(mao);
    mao.lerp(alvoMao, 1 - Math.exp(-dt * 7));
    if (dt > 0) maoVel.lerp(raio.copy(mao).sub(maoAntes).divideScalar(dt).clampLength(0, 9), 1 - Math.exp(-dt * 6));
    u.uMao.value.copy(mao);
    u.uMaoVel.value.copy(maoVel);
    u.uMaoForca.value += ((temMouse && mouse.dentro ? 1 : 0) - u.uMaoForca.value) * (1 - Math.exp(-dt * 3));

    estrelas.uniforms.uTempo.value = tempo;
    estrelas.uniforms.uAcende.value = Math.min(1, estado.acende * 1.4);
    estrelas.objeto.rotation.set(estado.giroEstrelas * 0.45 + tempo * 0.004, estado.giroEstrelas + tempo * 0.006, 0);

    tela.uniforms.uTempo.value = tempo;
    tela.uniforms.uAcende.value = estado.acende;
    tela.uniforms.uMao.value.set((mouse.x + 1) / 2, (mouse.y + 1) / 2);
    tela.uniforms.uPresenca.value = u.uMaoForca.value;

    if (composer) composer.render(dt);
    else renderer.render(cena, camera);
  }

  // compila os shaders fora da thread principal (quando o navegador deixa), antes do primeiro quadro
  const compilar = () => renderer.compileAsync(cena, camera).catch(() => {});

  return { renderer, camera, estado, quadro, medir, lerCores, compilar, nuvem, estrelas, tela, composer };
}

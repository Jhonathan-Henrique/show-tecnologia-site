// A nuvem: um Points só, com todas as formas guardadas na GPU (um atributo por forma). A cada momento o shader mistura
// duas delas ("de" e "para"); no meio da troca, uma onda abre os pontos em volta do objeto, para os lados e para o
// fundo, e eles voltam já na forma seguinte. Cada ponto tem a sua sorte (ritmo, fase, tamanho, brilho) e uma
// direção própria para onde é jogado na onda.
import * as THREE from 'three';

const VERT = /* glsl */ `
uniform float uMistura;   // 0 a 1 dentro da troca atual
uniform float uOnda;      // força da explosão desta troca
uniform float uEspalha;   // abertura: a nuvem começa espalhada e se junta no satélite
uniform float uEscalaDe;
uniform float uEscalaPara;
uniform float uTempo;
uniform float uAcende;    // abertura: 0 apagada, 1 acesa
uniform float uPx;        // tamanho-base do ponto, já em pixels do aparelho
uniform float uProfCentro;
uniform vec3 uMao;        // cursor no plano do objeto (coordenadas do mundo)
uniform vec3 uMaoVel;
uniform float uMaoForca;
uniform float uMaoRaio;
uniform float uOpacidade;
uniform vec3 uSegunda;
uniform vec3 uDestaque;
uniform vec3 uBrilho;

attribute vec3 aPara;
attribute vec3 aRumo;
attribute vec4 aSorte;    // x: ritmo, y: fase, z: tamanho, w: brilho

varying vec3 vCor;
varying float vAlfa;
varying float vMacio;

float suave(float t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

float hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float ruido(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y);
  float b = mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y);
  return mix(a, b, f.z);
}

void main() {
  float m = clamp(uMistura, 0.0, 1.0);
  vec3 p = mix(position * uEscalaDe, aPara * uEscalaPara, suave(m));

  // a onda: nula nas pontas e com pico no meio da troca; a nuvem abre em volta do objeto, gira como um redemoinho e
  // volta já na forma seguinte. Na troca ela não vem para cima da câmera (o texto da seção passa por cima dela); só a
  // abertura (uEspalha) começa com a nuvem bem aberta, envolvendo a câmera
  float wOnda = pow(max(sin(3.14159265 * clamp((m - 0.06) / 0.88, 0.0, 1.0)), 0.0), 2.2) * uOnda;
  float w = max(wOnda, uEspalha);
  vec3 q = p;
  float giro = w * (1.0 + 1.5 * aSorte.y);
  q.xz = mat2(cos(giro), -sin(giro), sin(giro), cos(giro)) * q.xz;
  q *= max(1.0 + wOnda * 1.3, 1.0 + uEspalha * 3.6);
  q += aRumo * (wOnda * (0.4 + 1.4 * aSorte.x) + uEspalha * (0.8 + 2.8 * aSorte.x));

  // vida: cada ponto anda numa volta pequena, no próprio ritmo
  float fase = aSorte.y * 6.2831853;
  float ritmo = 0.32 + 0.7 * aSorte.x;
  q += vec3(
    sin(uTempo * ritmo + fase),
    cos(uTempo * ritmo * 0.87 + fase * 1.7),
    sin(uTempo * ritmo * 0.71 + fase * 0.6)
  ) * (0.02 + 0.2 * wOnda + 0.32 * uEspalha);

  // o que a onda empurra na direção da câmera anda só um quarto: a nuvem se espalha para os lados e para o fundo
  vec4 mundo = modelMatrix * vec4(q, 1.0);
  vec3 base = (modelMatrix * vec4(p, 1.0)).xyz;
  vec3 paraCam = normalize(cameraPosition - base);
  float vem = dot(mundo.xyz - base, paraCam);
  mundo.xyz -= paraCam * max(vem, 0.0) * 0.75 * step(uEspalha, wOnda);

  // a mão: abre um vão em volta do cursor, empurra para a frente e arrasta na direção em que ele anda
  vec2 d = mundo.xy - uMao.xy;
  float perto = 1.0 - smoothstep(0.0, uMaoRaio, length(d));
  perto = perto * perto * uMaoForca;
  mundo.xyz += normalize(vec3(d, 0.8)) * perto * (0.48 + 0.75 * w) + uMaoVel * perto * 0.14;

  // a cor sai por ponto (não por pixel): manchas das duas cores da marca, escorrendo devagar pelo objeto
  float n = 0.62 * ruido(mundo.xyz * 0.34 + vec3(0.0, -uTempo * 0.14, uTempo * 0.09))
          + 0.38 * ruido(mundo.xyz * 0.95 + vec3(uTempo * 0.17));
  vCor = mix(uSegunda, uDestaque, smoothstep(0.4, 0.6, n));
  vCor = mix(vCor, uBrilho, smoothstep(0.84, 1.0, aSorte.w) * 0.85);

  vec4 vista = viewMatrix * mundo;
  gl_Position = projectionMatrix * vista;
  float prof = -vista.z;

  // tamanho: pisca devagar, cresce perto da câmera (com teto) e perto da mão
  float pisca = 0.5 + 0.5 * sin(uTempo * (1.9 + 3.1 * aSorte.x) + fase * 3.0);
  float tam = aSorte.z * (0.66 + 0.62 * pisca);
  float pertoCam = clamp(uProfCentro / max(prof, 0.01), 0.4, mix(4.2, 2.0, wOnda));
  gl_PointSize = uPx * (tam * mix(1.0, pertoCam, 0.78) * (1.0 + 0.15 * uEspalha) + perto * 1.4);

  // os pontos do fundo do objeto ficam mais apagados; os que chegam perto da câmera somem antes de tapar a tela (na
  // troca, bem antes); no pico da troca a nuvem inteira fica mais baixa, para o texto ler por cima
  float fundo = smoothstep(uProfCentro - 0.8, uProfCentro + 2.8, prof);
  float colado = smoothstep(mix(0.35, 3.4, wOnda), mix(2.4, 6.4, wOnda), prof);
  vAlfa = uAcende * uOpacidade * (0.5 + 0.5 * aSorte.w) * (1.0 - 0.78 * fundo * (1.0 - w)) * colado * (1.0 - 0.12 * w - 0.3 * wOnda);
  vMacio = clamp((pertoCam - 1.3) / 2.2, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `
varying vec3 vCor;
varying float vAlfa;
varying float vMacio;

void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float disco = 1.0 - smoothstep(mix(0.72, 0.18, vMacio), 1.0, dot(c, c));
  if (disco < 0.01) discard;
  gl_FragColor = vec4(vCor, disco * vAlfa * mix(1.0, 0.55, vMacio));
}
`;

export function criarNuvem(formas, { pontos }) {
  const n = pontos;
  const geo = new THREE.BufferGeometry();
  const atributos = formas.map((f) => new THREE.BufferAttribute(f.pontos.subarray(0, n * 3), 3));

  const rumo = new Float32Array(n * 3);
  const sorteAttr = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    // direção uniforme na esfera
    const z = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - z * z);
    rumo[i * 3] = s * Math.cos(a); rumo[i * 3 + 1] = s * Math.sin(a); rumo[i * 3 + 2] = z;
    sorteAttr[i * 4] = Math.random();
    sorteAttr[i * 4 + 1] = Math.random();
    sorteAttr[i * 4 + 2] = 0.55 + Math.random() ** 1.6 * 1.05;
    sorteAttr[i * 4 + 3] = Math.random();
  }
  geo.setAttribute('position', atributos[0]);
  geo.setAttribute('aPara', atributos[1]);
  geo.setAttribute('aRumo', new THREE.BufferAttribute(rumo, 3));
  geo.setAttribute('aSorte', new THREE.BufferAttribute(sorteAttr, 4));

  const uniforms = {
    uMistura: { value: 0 }, uOnda: { value: 1 }, uEspalha: { value: 0 }, uEscalaDe: { value: 1 }, uEscalaPara: { value: 1 },
    uTempo: { value: 0 }, uAcende: { value: 0 }, uPx: { value: 2 }, uProfCentro: { value: 11.5 },
    uMao: { value: new THREE.Vector3(999, 999, 0) }, uMaoVel: { value: new THREE.Vector3() },
    uMaoForca: { value: 0 }, uMaoRaio: { value: 2.1 }, uOpacidade: { value: 1 },
    uSegunda: { value: new THREE.Color() }, uDestaque: { value: new THREE.Color() }, uBrilho: { value: new THREE.Color() },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, uniforms,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const objeto = new THREE.Points(geo, material);
  objeto.frustumCulled = false;

  let par = [0, 1];
  return {
    objeto, uniforms,
    // escolhe as duas formas da troca atual (troca só a referência do atributo; nada é reenviado à GPU)
    usar(de, para) {
      if (par[0] === de && par[1] === para) return;
      par = [de, para];
      geo.setAttribute('position', atributos[de]);
      geo.setAttribute('aPara', atributos[para]);
    },
  };
}

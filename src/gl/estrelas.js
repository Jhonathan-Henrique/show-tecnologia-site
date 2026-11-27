// O fundo: estrelas espalhadas numa casca grossa em volta da cena, em profundidades bem diferentes. O grupo gira
// devagar com a página inteira e com o tempo, e a câmera, que segue o mouse, faz as de perto andarem mais que as de longe.
import * as THREE from 'three';

const VERT = /* glsl */ `
uniform float uTempo;
uniform float uPx;
uniform float uAcende;
attribute vec4 aSorte;   // x: ritmo, y: fase, z: tamanho, w: tom
varying float vAlfa;
varying float vTom;
void main() {
  vec4 vista = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * vista;
  float prof = -vista.z;
  float pisca = 0.5 + 0.5 * sin(uTempo * (0.7 + 2.2 * aSorte.x) + aSorte.y * 6.2831853);
  gl_PointSize = uPx * aSorte.z * clamp(26.0 / prof, 0.45, 2.6) * (0.75 + 0.5 * pisca);
  vAlfa = uAcende * (0.25 + 0.75 * pisca) * smoothstep(1.0, 6.0, prof);
  vTom = aSorte.w;
}
`;

const FRAG = /* glsl */ `
uniform vec3 uEstrela;
uniform vec3 uSegunda;
uniform vec3 uDestaque;
varying float vAlfa;
varying float vTom;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float disco = 1.0 - smoothstep(0.45, 1.0, dot(c, c));
  if (disco < 0.01) discard;
  vec3 cor = vTom < 0.14 ? uDestaque : (vTom < 0.3 ? uSegunda : uEstrela);
  gl_FragColor = vec4(cor, disco * vAlfa * 0.85);
}
`;

export function criarEstrelas({ quantas }) {
  const pos = new Float32Array(quantas * 3);
  const sorte = new Float32Array(quantas * 4);
  for (let i = 0; i < quantas; i++) {
    // casca de raio 9 a 60, mais densa por dentro
    const z = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - z * z);
    const r = 9 + Math.random() ** 1.5 * 51;
    pos[i * 3] = s * Math.cos(a) * r; pos[i * 3 + 1] = s * Math.sin(a) * r; pos[i * 3 + 2] = z * r;
    sorte[i * 4] = Math.random(); sorte[i * 4 + 1] = Math.random();
    sorte[i * 4 + 2] = 0.6 + Math.random() ** 3 * 1.6; sorte[i * 4 + 3] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSorte', new THREE.BufferAttribute(sorte, 4));
  const uniforms = {
    uTempo: { value: 0 }, uPx: { value: 2 }, uAcende: { value: 0 },
    uEstrela: { value: new THREE.Color() }, uSegunda: { value: new THREE.Color() }, uDestaque: { value: new THREE.Color() },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, uniforms,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  });
  const objeto = new THREE.Points(geo, material);
  objeto.frustumCulled = false;
  return { objeto, uniforms };
}

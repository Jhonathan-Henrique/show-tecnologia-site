// Passe final por cima da cena: uma grade fina de pontinhos que cintilam só onde a imagem está escura (o preto ganha
// textura de tela vista de perto), um halo fraco que segue a mão e uma vinheta leve. Valores em luz linear.
import * as THREE from 'three';

export const TELA = {
  uniforms: {
    tDiffuse: { value: null },
    uTempo: { value: 0 },
    uAcende: { value: 0 },
    uDpr: { value: 1 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uMao: { value: new THREE.Vector2(0.5, 0.5) },
    uHalo: { value: new THREE.Color() },
    uFundo: { value: new THREE.Color() },
    uGrade: { value: 1 },
    uPresenca: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTempo;
    uniform float uAcende;
    uniform float uDpr;
    uniform vec2 uRes;
    uniform vec2 uMao;
    uniform vec3 uHalo;
    uniform vec3 uFundo;
    uniform float uGrade;
    uniform float uPresenca;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 q = fract(vec3(p.xyx) * 0.1031);
      q += dot(q, q.yzx + 33.33);
      return fract((q.x + q.y) * q.z);
    }

    void main() {
      vec4 cor = texture2D(tDiffuse, vUv);
      float aspecto = uRes.x / uRes.y;

      // grade de pontinhos a cada 5 px de tela, cada um piscando no seu sorteio, 8 vezes por segundo
      vec2 px = gl_FragCoord.xy / uDpr;
      vec2 cel = floor(px / 5.0);
      float bola = 1.0 - smoothstep(0.1, 0.24, length(fract(px / 5.0) - 0.5));
      float pisca = hash12(cel + floor(uTempo * 8.0) * 13.7);
      float luz = max(max(cor.r, cor.g), cor.b);
      float escuro = 1.0 - smoothstep(0.0, 0.08, luz);
      vec2 c = vUv - 0.5; c.x *= aspecto;
      float vinheta = 1.0 - smoothstep(0.3, 1.0, length(c));
      float grade = bola * pisca * pisca * 0.011 * escuro * (0.3 + 0.7 * vinheta) * uAcende * uGrade;

      // halo da mão
      vec2 m = vUv - uMao; m.x *= aspecto;
      float halo = exp(-dot(m, m) * 16.0) * 0.005 * uAcende * uPresenca;

      cor.rgb = cor.rgb * mix(0.62, 1.0, vinheta) + vec3(grade) + uHalo * halo + uFundo;
      gl_FragColor = cor;
    }
  `,
};

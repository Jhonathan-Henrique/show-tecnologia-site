// Gera as formas da nuvem de pontos: `npm run formas`.
//
// Cada forma vira dois arquivos em public/formas/: <nome>-a.bin e <nome>-b.bin, cada um com METADE pontos (x, y, z)
// em Int16 (valor × 32767). O celular baixa só o "-a"; o desktop baixa os dois. Os pontos já saem centrados, com a
// maior meia-medida da forma igual a 1, e embaralhados: qualquer começo da lista é uma amostra uniforme da forma.
//
// De onde vem cada forma:
// - satélite, Terra e pino: geometria escrita aqui mesmo (a Terra usa o contorno dos continentes do Natural Earth,
//   domínio público, em fonte/dados/);
// - carro: modelo .glb em fonte/modelos/ (SUV da Quaternius, CC0);
// - caminhão: "Cargo Truck" de J-Toastie (Poly Pizza, CC-BY 3.0: o crédito vai no rodapé do site).
//
// O sorteio é por área, com dois ajustes para a forma "ler" em pontos: peça pequena ganha mais pontos do que a área
// dela daria (expoente < 1 na partilha entre peças), e uma parte dos pontos cai nas arestas vivas (dobras fortes e
// divisas entre materiais), que desenham o contorno.
import { NodeIO } from '@gltf-transform/core';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const AQUI = import.meta.dirname;
const SAIDA = resolve(AQUI, '../public/formas');
const METADE = 14000;
const N = METADE * 2;

// ---------- sorteio com semente (o resultado sai igual a cada rodada) ----------
let semente = 20261122;
const sorte = () => {
  semente |= 0; semente = (semente + 0x6d2b79f5) | 0;
  let t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = () => Math.sqrt(-2 * Math.log(1 - sorte())) * Math.cos(2 * Math.PI * sorte());

// ---------- geometria: triângulos em Float32Array (9 números por triângulo) ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const comp = (a) => Math.hypot(a[0], a[1], a[2]);

function caixa([cx, cy, cz], [sx, sy, sz]) {
  const x = sx / 2, y = sy / 2, z = sz / 2;
  const v = [[-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z], [-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]]
    .map(([a, b, c]) => [a + cx, b + cy, c + cz]);
  const f = [[0, 1, 2], [0, 2, 3], [4, 6, 5], [4, 7, 6], [0, 4, 5], [0, 5, 1], [3, 2, 6], [3, 6, 7], [0, 3, 7], [0, 7, 4], [1, 5, 6], [1, 6, 2]];
  return f.flatMap(([a, b, c]) => [...v[a], ...v[b], ...v[c]]);
}

// cilindro de `a` até `b` (tubo + tampas)
function cilindro(a, b, r, seg = 18) {
  const eixo = sub(b, a); const h = comp(eixo); const w = eixo.map((v) => v / h);
  const aux = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const u = cruz(w, aux); const lu = comp(u); u[0] /= lu; u[1] /= lu; u[2] /= lu;
  const v = cruz(w, u);
  const p = (base, ang) => [0, 1, 2].map((k) => base[k] + r * (Math.cos(ang) * u[k] + Math.sin(ang) * v[k]));
  const t = [];
  for (let i = 0; i < seg; i++) {
    const a0 = (i / seg) * Math.PI * 2, a1 = ((i + 1) / seg) * Math.PI * 2;
    const p0 = p(a, a0), p1 = p(a, a1), q0 = p(b, a0), q1 = p(b, a1);
    t.push(...p0, ...p1, ...q1, ...p0, ...q1, ...q0, ...a, ...p1, ...p0, ...b, ...q0, ...q1);
  }
  return t;
}

// prato parabólico virado para +z, centro da boca em `c`
function prato(c, raio, fundo, anel = 14, seg = 36) {
  const t = [];
  const pt = (r, ang) => [c[0] + r * Math.cos(ang), c[1] + r * Math.sin(ang), c[2] - fundo * (1 - (r / raio) ** 2)];
  for (let i = 0; i < anel; i++) for (let j = 0; j < seg; j++) {
    const r0 = (i / anel) * raio, r1 = ((i + 1) / anel) * raio;
    const a0 = (j / seg) * Math.PI * 2, a1 = ((j + 1) / seg) * Math.PI * 2;
    t.push(...pt(r0, a0), ...pt(r1, a0), ...pt(r1, a1), ...pt(r0, a0), ...pt(r1, a1), ...pt(r0, a1));
  }
  return t;
}

const grupo = (nome, tris, peso = 1) => ({ nome, tris: Float32Array.from(tris), peso });

// ---------- modelos .glb ----------
async function lerGlb(arquivo, pesos = {}) {
  const doc = await new NodeIO().read(resolve(AQUI, 'modelos', arquivo));
  const grupos = [];
  for (const cena of doc.getRoot().listScenes()) cena.traverse((no) => {
    const malha = no.getMesh(); if (!malha) return;
    const M = no.getWorldMatrix();
    for (const prim of malha.listPrimitives()) {
      const pos = prim.getAttribute('POSITION'); const idx = prim.getIndices();
      const n = idx ? idx.getCount() : pos.getCount();
      const tris = new Float32Array(n * 3); const v = [0, 0, 0];
      for (let i = 0; i < n; i++) {
        pos.getElement(idx ? idx.getScalar(i) : i, v);
        tris[i * 3] = M[0] * v[0] + M[4] * v[1] + M[8] * v[2] + M[12];
        tris[i * 3 + 1] = M[1] * v[0] + M[5] * v[1] + M[9] * v[2] + M[13];
        tris[i * 3 + 2] = M[2] * v[0] + M[6] * v[1] + M[10] * v[2] + M[14];
      }
      const material = prim.getMaterial()?.getName() ?? '';
      grupos.push({ nome: `${no.getName()}/${material}`, tris, peso: pesos[material] ?? 1 });
    }
  });
  return grupos;
}

// ---------- sorteio na superfície ----------
function areaTri(t, i) {
  const a = [t[i], t[i + 1], t[i + 2]], b = [t[i + 3], t[i + 4], t[i + 5]], c = [t[i + 6], t[i + 7], t[i + 8]];
  return comp(cruz(sub(b, a), sub(c, a))) / 2;
}

function partilha(pesos, total) {
  const soma = pesos.reduce((s, p) => s + p, 0);
  const brutos = pesos.map((p) => (p / soma) * total);
  const inteiros = brutos.map(Math.floor);
  let falta = total - inteiros.reduce((s, v) => s + v, 0);
  brutos.map((b, i) => [b - Math.floor(b), i]).sort((x, y) => y[0] - x[0]).slice(0, falta).forEach(([, i]) => inteiros[i]++);
  return inteiros;
}

function naSuperficie(grupos, n, saida) {
  const areas = grupos.map((g) => { const a = []; for (let i = 0; i < g.tris.length; i += 9) a.push(areaTri(g.tris, i)); return a; });
  const totais = areas.map((a) => a.reduce((s, v) => s + v, 0));
  const cotas = partilha(grupos.map((g, k) => (totais[k] > 0 ? totais[k] ** 0.62 * g.peso : 0)), n);
  grupos.forEach((g, k) => {
    const acum = new Float64Array(areas[k].length); let s = 0;
    areas[k].forEach((a, i) => { s += a; acum[i] = s; });
    for (let c = 0; c < cotas[k]; c++) {
      const alvo = sorte() * s; let lo = 0, hi = acum.length - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (acum[m] < alvo) lo = m + 1; else hi = m; }
      let u = sorte(), v = sorte(); if (u + v > 1) { u = 1 - u; v = 1 - v; }
      const t = g.tris, i = lo * 9;
      for (let e = 0; e < 3; e++) saida.push(t[i + e] + u * (t[i + 3 + e] - t[i + e]) + v * (t[i + 6 + e] - t[i + e]));
    }
  });
}

// arestas vivas: dobra acima de `limite` graus, borda aberta ou divisa entre dois materiais
function nasArestas(grupos, n, saida, limite = 30) {
  let min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (const g of grupos) for (let i = 0; i < g.tris.length; i += 3) for (let e = 0; e < 3; e++) {
    min[e] = Math.min(min[e], g.tris[i + e]); max[e] = Math.max(max[e], g.tris[i + e]);
  }
  const passo = comp(sub(max, min)) * 2e-5;
  const chave = (t, i) => `${Math.round(t[i] / passo)},${Math.round(t[i + 1] / passo)},${Math.round(t[i + 2] / passo)}`;
  const arestas = new Map();
  grupos.forEach((g, k) => {
    const t = g.tris;
    for (let i = 0; i < t.length; i += 9) {
      const nrm = cruz(sub([t[i + 3], t[i + 4], t[i + 5]], [t[i], t[i + 1], t[i + 2]]), sub([t[i + 6], t[i + 7], t[i + 8]], [t[i], t[i + 1], t[i + 2]]));
      const l = comp(nrm); if (l < 1e-12) continue;
      nrm[0] /= l; nrm[1] /= l; nrm[2] /= l;
      const vs = [0, 3, 6].map((o) => ({ k: chave(t, i + o), p: [t[i + o], t[i + o + 1], t[i + o + 2]] }));
      for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
        const id = vs[a].k < vs[b].k ? `${vs[a].k}|${vs[b].k}` : `${vs[b].k}|${vs[a].k}`;
        const reg = arestas.get(id) ?? { a: vs[a].p, b: vs[b].p, faces: [] };
        reg.faces.push({ nrm, k }); arestas.set(id, reg);
      }
    }
  });
  const cos = Math.cos((limite * Math.PI) / 180);
  const vivas = [];
  for (const r of arestas.values()) {
    const [f0, f1] = r.faces;
    const viva = r.faces.length === 1 || f0.k !== f1.k || f0.nrm[0] * f1.nrm[0] + f0.nrm[1] * f1.nrm[1] + f0.nrm[2] * f1.nrm[2] < cos;
    if (viva) vivas.push(r);
  }
  const acum = []; let s = 0;
  for (const r of vivas) { s += comp(sub(r.b, r.a)); acum.push(s); }
  for (let c = 0; c < n; c++) {
    const alvo = sorte() * s; let lo = 0, hi = acum.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (acum[m] < alvo) lo = m + 1; else hi = m; }
    const r = vivas[lo], u = sorte();
    for (let e = 0; e < 3; e++) saida.push(r.a[e] + u * (r.b[e] - r.a[e]));
  }
  return vivas.length;
}

function dosTriangulos(grupos, { arestas = 0.28, limite = 24 } = {}) {
  const pts = [];
  const nA = Math.round(N * arestas);
  naSuperficie(grupos, N - nA, pts);
  if (nA) nasArestas(grupos, nA, pts, limite);
  return pts;
}

// ---------- formas escritas aqui ----------
function satelite() {
  const g = [];
  // corpo e a "saia" de trás
  g.push(grupo('corpo', caixa([0, 0, 0], [1.15, 1.2, 1.05]), 1));
  g.push(grupo('base', caixa([0, 0, -0.66], [0.82, 0.82, 0.22]), 1.4));
  // prato grande na frente (virado para +z, como os painéis) e o alimentador no meio dele
  g.push(grupo('prato', prato([0, 0.02, 1.02], 0.82, 0.28), 1.8));
  g.push(grupo('haste', cilindro([0, 0.02, 0.74], [0, 0.02, 1.32], 0.035, 10), 2.4));
  g.push(grupo('alimentador', cilindro([0, 0.02, 1.32], [0, 0.02, 1.46], 0.1, 14), 2.4));
  g.push(grupo('apoio', cilindro([0, 0.0, 0.52], [0, 0.02, 0.76], 0.13, 14), 1.6));
  // antenas finas em cima
  g.push(grupo('antena', cilindro([0.3, 0.6, -0.2], [0.46, 1.32, -0.3], 0.024, 8), 2.6));
  g.push(grupo('antena', cilindro([-0.32, 0.6, 0.15], [-0.4, 1.12, 0.22], 0.024, 8), 2.6));
  g.push(grupo('ponta', caixa([0.46, 1.34, -0.3], [0.1, 0.1, 0.1]), 2.6));
  // asas: braço, junta e dois painéis por lado, de frente (plano xy), cada um com a grade das células por cima
  const W = 0.98, H = 1.0, gap = 0.07;
  for (const lado of [-1, 1]) {
    g.push(grupo('braco', cilindro([lado * 0.58, 0, 0], [lado * 1.02, 0, 0], 0.055, 12), 2.2));
    g.push(grupo('junta', caixa([lado * 1.03, 0, 0], [0.1, 0.24, 0.16]), 2.2));
    for (let p = 0; p < 2; p++) {
      const x0 = lado * (1.1 + p * (W + gap)), cx = x0 + lado * (W / 2);
      g.push(grupo('painel', caixa([cx, 0, 0], [W, H, 0.035]), 1));
      for (let i = 0; i <= 4; i++) g.push(grupo('grade', caixa([x0 + lado * (i * W / 4), 0, 0.024], [0.026, H, 0.016]), 3));
      for (let j = 0; j <= 4; j++) g.push(grupo('grade', caixa([cx, -H / 2 + j * H / 4, 0.024], [W, 0.026, 0.016]), 3));
    }
  }
  return dosTriangulos(g, { arestas: 0.12 });
}

// Terra: continentes cheios, mar ralo e dois anéis de órbita. Longitude 0 de frente para +z.
function terra() {
  const geo = JSON.parse(readFileSync(resolve(AQUI, 'dados/ne_50m_land.geojson'), 'utf8'));
  const poligonos = [];
  for (const f of geo.features) {
    const c = f.geometry.coordinates;
    const lista = f.geometry.type === 'Polygon' ? [c] : c;
    for (const aneis of lista) {
      let bb = [180, 90, -180, -90];
      for (const [x, y] of aneis[0]) bb = [Math.min(bb[0], x), Math.min(bb[1], y), Math.max(bb[2], x), Math.max(bb[3], y)];
      poligonos.push({ aneis, bb });
    }
  }
  const dentroAnel = (anel, x, y) => {
    let d = false;
    for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
      const [xi, yi] = anel[i], [xj, yj] = anel[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
    }
    return d;
  };
  const terraFirme = (lon, lat) => poligonos.some((p) => lon >= p.bb[0] && lon <= p.bb[2] && lat >= p.bb[1] && lat <= p.bb[3]
    && dentroAnel(p.aneis[0], lon, lat) && !p.aneis.slice(1).some((h) => dentroAnel(h, lon, lat)));
  const esfera = () => { const v = [gauss(), gauss(), gauss()]; const l = comp(v); return v.map((x) => x / l); };
  const lonLat = ([x, y, z]) => [(Math.atan2(x, z) * 180) / Math.PI, (Math.asin(y) * 180) / Math.PI];

  const pts = [];
  const nTerra = Math.round(N * 0.8), nMar = Math.round(N * 0.07), nOrbita = N - nTerra - nMar;
  let t = 0, m = 0;
  while (t < nTerra || m < nMar) {
    const p = esfera(); const [lon, lat] = lonLat(p);
    if (terraFirme(lon, lat)) { if (t < nTerra) { pts.push(...p); t++; } }
    else if (m < nMar) { pts.push(...p.map((v) => v * 0.995)); m++; }
  }
  // duas órbitas inclinadas, um pouco maiores que a Terra
  const orbitas = [{ r: 1.32, inc: 0.42, giro: 0.3 }, { r: 1.48, inc: -0.62, giro: 1.9 }];
  for (let i = 0; i < nOrbita; i++) {
    const o = orbitas[i % 2]; const a = sorte() * Math.PI * 2; const r = o.r + gauss() * 0.006;
    let x = r * Math.cos(a), y = gauss() * 0.006, z = r * Math.sin(a);
    [y, z] = [y * Math.cos(o.inc) - z * Math.sin(o.inc), y * Math.sin(o.inc) + z * Math.cos(o.inc)];
    [x, z] = [x * Math.cos(o.giro) + z * Math.sin(o.giro), -x * Math.sin(o.giro) + z * Math.cos(o.giro)];
    pts.push(x, y, z);
  }
  return pts;
}

// Pino de mapa com o furo, de pé no chão, e as ondas do "ping" em volta da ponta.
function pino() {
  const R = 0.6, cy = 0.4, ponta = -1.0, furo = 0.25, esp = 0.32;
  // contorno: as duas retas tangentes da ponta até a cabeça
  const d = cy - ponta, alfa = Math.asin(R / d);
  const tang = (lado) => { const ang = -Math.PI / 2 + lado * (Math.PI / 2 - alfa); return [R * Math.cos(ang), cy + R * Math.sin(ang)]; };
  const [tdx, tdy] = tang(1);
  const dentro = (x, y) => {
    if (x * x + (y - cy) ** 2 < furo * furo) return false;
    if (x * x + (y - cy) ** 2 <= R * R) return true;
    if (y < ponta || y > tdy) return false;
    const larg = (tdx * (y - ponta)) / (tdy - ponta);
    return Math.abs(x) <= larg;
  };
  const perim = []; // pontos do contorno externo e do furo, para as paredes
  const passos = 600;
  const angIni = -Math.PI / 2 + (Math.PI / 2 - alfa), angFim = Math.PI * 1.5 - (Math.PI / 2 - alfa);
  for (let i = 0; i <= passos; i++) { const a = angIni + ((angFim - angIni) * i) / passos; perim.push([R * Math.cos(a), cy + R * Math.sin(a)]); }
  for (let i = 0; i <= 120; i++) { const u = i / 120; perim.push([-tdx * (1 - u), tdy + (ponta - tdy) * u]); perim.push([tdx * (1 - u), tdy + (ponta - tdy) * u]); }
  const furoPerim = []; for (let i = 0; i < 300; i++) { const a = (i / 300) * Math.PI * 2; furoPerim.push([furo * Math.cos(a), cy + furo * Math.sin(a)]); }

  const pts = [];
  const nFaces = Math.round(N * 0.46), nParede = Math.round(N * 0.22), nOndas = N - nFaces - nParede;
  for (let i = 0; i < nFaces; ) {
    const x = (sorte() * 2 - 1) * R, y = ponta + sorte() * (cy + R - ponta);
    if (!dentro(x, y)) continue;
    pts.push(x, y, (sorte() < 0.5 ? -1 : 1) * esp / 2); i++;
  }
  for (let i = 0; i < nParede; i++) {
    const lista = sorte() < 0.78 ? perim : furoPerim; const [x, y] = lista[Math.floor(sorte() * lista.length)];
    pts.push(x, y, (sorte() - 0.5) * esp);
  }
  // ondas no chão (plano xz, na altura da ponta), da menor para a maior
  const raios = [0.42, 0.78, 1.14, 1.5]; const somaR = raios.reduce((s, r) => s + r, 0);
  for (let i = 0; i < nOndas; i++) {
    let alvo = sorte() * somaR, k = 0; while (alvo > raios[k]) { alvo -= raios[k]; k++; }
    const a = sorte() * Math.PI * 2, r = raios[k] + gauss() * 0.008;
    pts.push(r * Math.cos(a), ponta - 0.02, r * Math.sin(a));
  }
  return pts;
}

// ---------- normalizar, embaralhar e gravar ----------
function grava(nome, pts) {
  const n = pts.length / 3;
  if (n !== N) throw new Error(`${nome}: ${n} pontos, esperava ${N}`);
  const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
  for (let i = 0; i < pts.length; i += 3) for (let e = 0; e < 3; e++) { min[e] = Math.min(min[e], pts[i + e]); max[e] = Math.max(max[e], pts[i + e]); }
  const centro = [0, 1, 2].map((e) => (min[e] + max[e]) / 2);
  const meia = Math.max(...[0, 1, 2].map((e) => (max[e] - min[e]) / 2));
  const ordem = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(sorte() * (i + 1)); [ordem[i], ordem[j]] = [ordem[j], ordem[i]]; }
  const q = new Int16Array(N * 3);
  ordem.forEach((o, i) => { for (let e = 0; e < 3; e++) q[i * 3 + e] = Math.round(((pts[o * 3 + e] - centro[e]) / meia) * 32767); });
  const bytes = Buffer.from(q.buffer);
  writeFileSync(resolve(SAIDA, `${nome}-a.bin`), bytes.subarray(0, METADE * 6));
  writeFileSync(resolve(SAIDA, `${nome}-b.bin`), bytes.subarray(METADE * 6));
  const medidas = [0, 1, 2].map((e) => ((max[e] - min[e]) / 2 / meia).toFixed(2)).join(' × ');
  console.log(`${nome}: ${N} pontos, meias-medidas ${medidas}`);
}

mkdirSync(SAIDA, { recursive: true });
grava('satelite', satelite());
grava('terra', terra());
grava('carro', dosTriangulos(await lerGlb('suv.glb', { Windows: 1.5, Headlights: 3, TailLights: 3, Grey: 1.6 })));
grava('caminhao', dosTriangulos(await lerGlb('caminhao-bau.glb', { truck_windows: 2.2, truck_headlight: 3, truck_backlight: 2.5 })));
grava('pino', pino());

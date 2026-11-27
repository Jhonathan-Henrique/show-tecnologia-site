// Baixa as formas da nuvem (public/formas/, geradas por `npm run formas`) e conta os bytes para a abertura mostrar o
// carregamento de verdade. Cada forma tem duas metades: o celular baixa só a primeira (14 mil pontos), o desktop as
// duas (28 mil). Os pontos chegam em Int16 e viram Float32 no raio 1.
export const FORMAS = ['satelite', 'terra', 'carro', 'caminhao', 'pino'];
const BYTES_METADE = 14000 * 6;

export async function baixarFormas({ celular, aoProgresso = () => {} }) {
  const partes = celular ? ['a'] : ['a', 'b'];
  const base = import.meta.env.BASE_URL;
  const total = FORMAS.length * partes.length * BYTES_METADE;
  let recebido = 0;

  async function baixar(url) {
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`${url}: ${resp.status}`);
    if (!resp.body) { const b = await resp.arrayBuffer(); recebido += b.byteLength; aoProgresso(recebido / total); return new Uint8Array(b); }
    const leitor = resp.body.getReader();
    const pedacos = []; let n = 0;
    for (;;) {
      const { done, value } = await leitor.read();
      if (done) break;
      pedacos.push(value); n += value.length; recebido += value.length;
      aoProgresso(Math.min(1, recebido / total));
    }
    const junto = new Uint8Array(n); let o = 0;
    for (const p of pedacos) { junto.set(p, o); o += p.length; }
    return junto;
  }

  const brutos = await Promise.all(FORMAS.flatMap((f) => partes.map((p) => baixar(`${base}formas/${f}-${p}.bin`))));
  return FORMAS.map((nome, k) => {
    const pedacos = brutos.slice(k * partes.length, (k + 1) * partes.length);
    const n = pedacos.reduce((s, b) => s + b.byteLength / 6, 0);
    const pontos = new Float32Array(n * 3); let o = 0;
    for (const b of pedacos) {
      const q = new Int16Array(b.buffer, b.byteOffset, b.byteLength / 2);
      for (let i = 0; i < q.length; i++) pontos[o++] = q[i] / 32767;
    }
    return { nome, pontos };
  });
}

// A última forma é o nome da marca escrito em pontos, gerada aqui mesmo com a fonte dos títulos (que já carregou na
// abertura): trocar o nome no rodapé troca a palavra da nuvem. Letras em 3D: as duas faces e as paredes do contorno.
export function formaDeTexto(texto, n, { fonte = '600 360px "Barlow Condensed"', espessura = 0.075, parede = 0.36 } = {}) {
  const tela = document.createElement('canvas');
  let g = tela.getContext('2d', { willReadFrequently: true });
  g.font = fonte;
  const m = g.measureText(texto);
  const pad = 8;
  const L = Math.ceil(m.actualBoundingBoxLeft + m.actualBoundingBoxRight) + pad * 2;
  const A = Math.ceil(m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) + pad * 2;
  tela.width = L; tela.height = A;
  g = tela.getContext('2d', { willReadFrequently: true });
  g.font = fonte;
  g.fillStyle = '#fff';
  g.fillText(texto, pad + m.actualBoundingBoxLeft, pad + m.actualBoundingBoxAscent);
  const px = g.getImageData(0, 0, L, A).data;
  const cheio = (x, y) => x >= 0 && y >= 0 && x < L && y < A && px[(y * L + x) * 4 + 3] > 127;
  const dentro = [], borda = [];
  for (let y = 0; y < A; y++) for (let x = 0; x < L; x++) {
    if (!cheio(x, y)) continue;
    dentro.push(x, y);
    if (!cheio(x + 1, y) || !cheio(x - 1, y) || !cheio(x, y + 1) || !cheio(x, y - 1)) borda.push(x, y);
  }
  const meia = (L - pad * 2) / 2, cx = L / 2, cy = A / 2;
  const pontos = new Float32Array(n * 3);
  const nParede = Math.round(n * parede);
  for (let i = 0; i < n; i++) {
    const naParede = i < nParede;
    const lista = naParede ? borda : dentro;
    const k = Math.floor(Math.random() * (lista.length / 2));
    const x = lista[k * 2] + Math.random(), y = lista[k * 2 + 1] + Math.random();
    pontos[i * 3] = (x - cx) / meia;
    pontos[i * 3 + 1] = -(y - cy) / meia;
    pontos[i * 3 + 2] = naParede ? (Math.random() * 2 - 1) * espessura : (Math.random() < 0.5 ? -1 : 1) * espessura;
  }
  return pontos;
}

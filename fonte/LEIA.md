# As formas da nuvem

A nuvem de pontos do site monta cinco formas, nesta ordem: **satélite → Terra → carro → caminhão → pino de mapa**. A
sexta, o nome da marca no rodapé, não vem daqui: o site escreve na hora, com a fonte dos títulos, a palavra de
`data-texto` em `src/sections/rodape.html`.

Cada forma é um arquivo em `public/formas/`, em duas metades: `<nome>-a.bin` (14 mil pontos, o que o celular baixa) e
`<nome>-b.bin` (mais 14 mil, que o computador soma). Os pontos já vêm centrados, com a maior meia-medida igual a 1, e
embaralhados. O site só lê esses arquivos: os modelos e o mapa deste diretório servem para gerar de novo.

## Gerar de novo

```
npm run formas
```

Roda `fonte/formas.mjs` (precisa do `@gltf-transform/core`, que o projeto instala como dependência de desenvolvimento)
e regrava os dez arquivos de `public/formas/`. O sorteio tem semente fixa: rodar de novo sem mudar nada dá os mesmos
arquivos.

De onde vem cada forma:

| forma | origem |
|---|---|
| satélite | geometria escrita no script (corpo, prato, antenas e dois painéis por asa, com a grade das células) |
| Terra | pontos sorteados na esfera e mantidos só onde há terra, pelo contorno dos continentes em `dados/ne_50m_land.geojson`; mais um pouco de mar e duas órbitas |
| carro | `modelos/suv.glb` |
| caminhão | `modelos/caminhao-bau.glb` |
| pino | geometria escrita no script (o pino com o furo e as quatro ondas do "ping" no chão) |

O sorteio é por área, com dois ajustes para a forma "ler" em pontos: peça pequena (vidro, farol, roda) ganha mais
pontos do que a área dela daria, e uma parte dos pontos (28% nos veículos) cai nas arestas vivas, as dobras fortes e as
divisas entre materiais, que desenham o contorno.

## Trocar um objeto

1. Ache um modelo 3D livre para uso comercial, em `.glb` (Poly Pizza e Sketchfab têm filtro de licença; CC0 não pede
   crédito, CC-BY pede o nome do autor no site). Modelo simples, de poucas peças, lê melhor em pontos do que um modelo
   cheio de detalhe miúdo.
2. Salve em `fonte/modelos/` e troque o arquivo na linha da forma, no fim de `formas.mjs`
   (`grava('carro', dosTriangulos(await lerGlb('suv.glb', { ... })))`). O objeto entre chaves dá mais pontos a um
   material (pelo nome do material no modelo): use para o vidro, os faróis, um logotipo.
3. `npm run formas`, e acerte a pose da forma (posição, giro e tamanho) em `src/motion/roteiro.js` (`CENAS`, no
   computador e no celular).

Trocar a ordem ou o número de formas: a lista `FORMAS` em `src/gl/formas.js` (os arquivos baixados), as linhas
`grava(...)` de `formas.mjs`, o `data-forma` de cada seção e uma pose para cada nome em `CENAS`.

## Créditos e licenças

- `modelos/suv.glb`: "SUV", de Quaternius, CC0 (domínio público), baixado do Poly Pizza.
- `modelos/caminhao-bau.glb`: "Cargo Truck", de J-Toastie, CC-BY 3.0, baixado do Poly Pizza. A licença pede o crédito
  ao autor: ele está no rodapé do site. Se trocar o caminhão, troque o crédito.
- `dados/ne_50m_land.geojson`: contorno das terras do Natural Earth (escala 1:50 milhões), domínio público.

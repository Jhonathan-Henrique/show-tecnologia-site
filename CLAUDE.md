# Guia do projeto — Ping

(Salve como `CLAUDE.md` na raiz do projeto se você usa o Claude Code, ou como `AGENTS.md` se usa o Codex, o Cursor ou outro agente. O conteúdo é o mesmo.)

Site da Ping, uma empresa fictícia de rastreamento veicular (rastreador para carro, moto e caminhão, bloqueio pelo app, central 24 horas, gestão de frotas). Vite sem framework, Three.js, GSAP, Lenis, fontes Barlow Condensed e Barlow (Fontsource). **O espaço visto de perto: preto, estrelas em profundidade e uma nuvem de 28 mil pontos que monta satélite, Terra, carro, caminhão e pino de mapa, presa à rolagem, explodindo em volta da câmera a cada troca; no rodapé, os pontos escrevem o nome da marca.** O código já vem pronto em `arquivos/src/`, a página no `arquivos/index.html` e as formas da nuvem em `arquivos/public/formas/`: o trabalho é montar, conferir e, depois, personalizar. A régua é site de premiação: os tempos, as curvas e as medidas estão acertados. Se algo parece "ok", ainda não está pronto.

## Arquitetura
- **Uma seção por arquivo.** O `index.html` só tem o `<head>`, a ordem das partes (`<!-- @secao hero -->` etc.), o canvas e o cursor; o plugin `secoes` do `vite.config.js` troca cada marca pelo `src/sections/<nome>.html`, no dev e no build. Cada parte tem o HTML e a folha dela lado a lado em `src/sections/` (`hero.html` e `hero.css`); as três seções sobre a nuvem (`cobertura.html`, `carro.html`, `frotas.html`) dividem o `cena.css`. Os textos e os contatos estão nesses HTML; o JS não guarda texto.
- **O CSS é uma folha só**, `src/styles/site.css` (por `@import`, nesta ordem: as fontes do Fontsource, `tokens.css`, `base.css` e a folha de cada seção), ligada por `<link>` no `<head>`. Antes dela, inline: o script que liga o tema (`?tema=`), a classe `js` (com a trava de 5 s) e a `reduzido`; o fundo preto; e o estilo da abertura, que já está no HTML. Nunca importe CSS pelo JS: no dev do Vite ele chega depois dos módulos e a página pinta crua por um instante a cada recarregamento.
- **O 3D é um canvas fixo atrás da página** (`.espaco`, `100lvh`, sem receber clique). A página rola por cima dele; quem diz em que forma a nuvem está e onde ela fica é o roteiro, a partir da posição das seções.
- **Módulos** (cada um explica o que faz no cabeçalho):

  | arquivo | o que faz |
  |---|---|
  | `src/main.js` | liga tudo na ordem: rolagem, barra, cursor, faixas, links internos; baixa as formas (com a abertura contando), escreve o nome do rodapé em pontos, cria o 3D, compila os shaders sem travar e dispara a abertura (ou abre montado com `?pronto`) |
  | `src/gl/formas.js` | `FORMAS` (a ordem dos arquivos de `public/formas/`), o download com o progresso em bytes e `formaDeTexto()`, que escreve uma palavra em pontos 3D com a fonte dos títulos |
  | `src/gl/nuvem.js` | o `Points` com as formas na GPU e o shader: a mistura de duas formas, a onda da troca (redemoinho, escala e espalhamento), a volta de cada ponto, o vão do cursor, o tamanho por distância, a cor por ruído |
  | `src/gl/estrelas.js` | o campo de estrelas numa casca em volta da cena, piscando |
  | `src/gl/tela.js` | o passe final (só no computador): a grade de pontinhos no escuro, a vinheta e o halo do mouse, e o fundo somado |
  | `src/gl/espaco.js` | o renderizador, a câmera (órbita com o mouse; giro sozinho no toque), as cores lidas do CSS, a mão no plano do objeto e o desenho de cada quadro. No celular: DPR até 1,5 e sem o passe de tela |
  | `src/motion/roteiro.js` | `CENAS`: a forma, a posição, o giro, o tamanho e a força da explosão de cada seção, no computador e no celular; mede as seções, transforma a rolagem no "filme" (com teto de velocidade) e faz o objeto flutuar |
  | `src/motion/abertura.js` | a abertura: o número pelo download (curva mínima de 2,1 s), o nome que vira ponto e o anel do ping |
  | `src/motion/smooth.js` | o Lenis no relógio do GSAP (`lerp` 0,068); `REDUZIDO` |
  | `src/motion/guia.js` | o freio da roda: o alvo nunca passa de 0,48 tela à frente; no toque, nada muda |
  | `src/motion/scrollbar.js` | a barra de rolagem própria |
  | `src/motion/marcos.js` | os textos `.marco` ganham `.is-visto` ao chegar à tela |
  | `src/motion/cursor.js` | o cursor próprio e o anel do clique |
  | `src/motion/faixas.js` | as três faixas do fecho: repete as palavras até cobrir a tela, duplica e corre; desacelera no mouse |
- **Parâmetros de URL**: `?tema=aurora|alerta|prata` troca a paleta (a nuvem junto); `?pronto` abre a página montada, sem a coreografia da abertura (o download continua igual), o mesmo que acontece com movimento reduzido.
- **No console**: `window.__ping` guarda o 3D, o roteiro e o Lenis, para conferir (`__ping.roteiro.atual` é a posição do filme: 0 no satélite, 5 na palavra).

## Design system
- **Cores em papéis**, nunca pelo nome (`tokens.css`): `--fundo` (o espaço), `--texto`, `--apoio` (o texto de apoio), `--fio` (linhas), `--destaque` (o verde-limão: botão, marcadores, foco, metade da nuvem), `--segunda` (o verde-petróleo, a outra metade), `--brilho` (o tom claro dos pontos que acendem), `--estrela` e `--cta-texto` (a letra do botão). O `espaco.js` lê essas variáveis na criação: a nuvem, as estrelas e o halo seguem a paleta. Os temas (`.tema-aurora`, `.tema-alerta`, `.tema-prata`) trocam os papéis de uma vez.
- **Tipos**: `--f-titulo` (Barlow Condensed) em 600, caixa alta, nos títulos, e em 500 na frase do meio; `--f-texto` (Barlow) em 300 (hero, fecho, rodapé), 400 (corpo) e 600 (destaques e rótulos). Contorno pelo `.contorno` (`-webkit-text-stroke`).
- **Escala**: `--u` acompanha a tela (o hero, as faixas e os títulos do fecho); `--su` é 1 px de verdade a partir de 1280 de largura e só encolhe abaixo (as seções). Título de seção sobre a nuvem em 72 px (42 no celular), corpo em 18 (16 no celular). `--margem` é a margem lateral (3,4% da tela, de 24 a 56 px).
- **Botões** (`.botao`, `.botao--pilula`, `.botao--vazado`): pílula; no hover, um fundo claro sobe de baixo e um anel da cor de destaque aparece; encolhem no clique. 44 px de altura no celular.

## Regras de movimento
- **A nuvem é presa à rolagem, com teto.** A rolagem dá o alvo; o filme corre atrás com no máximo 0,8 troca por segundo (2,6 quando está muito atrás). Não troque por um `scrub` direto: um gesto forte passaria por três formas num quadro.
- **A forma assenta com o texto no meio da tela.** No computador, a forma fica montada enquanto o meio do texto da seção (o elemento com `data-ancora`) está entre 72% e 30% da altura da tela; no celular, entre 90% e 52% (o objeto mora no alto e o texto no pé). As trocas acontecem entre uma seção e a outra. Seção mais alta ou mais baixa muda o ritmo das trocas: confira rolando.
- **A explosão é a peça.** A força de cada troca é o `onda` da forma que chega, em `CENAS`; zero vira só mistura. Não tire a onda nem a deixe mais fraca que 0,7: sem ela, a troca é um morph comum e o espaço deixa de parecer 3D. O contrário também estraga: a onda que abre a nuvem demais ou a joga para cima da câmera enche a tela de pontos grandes, e o texto da seção deixa de ler.
- **Texto entra por tempo, num marco**, uma vez. Preso à rolagem, só a nuvem e as estrelas.
- **A abertura é carregamento de verdade**: o número segue os bytes, a página fica travada até o fim e não reage à rolagem. Não acelere com gesto nem troque o número por um tempo fixo.
- **Hover só com mouse** (`@media (hover: hover) and (pointer: fine)`); foco do teclado e toque dão a mesma resposta. Todo clicável novo ganha os três.
- **Freio sem parada**: o teto do Lenis segura um gesto violento, mas nunca engole o gesto nem prende a página. Não ponha seção presa por tempo nem `snap`.
- `prefers-reduced-motion`: sem a coreografia da abertura, sem Lenis, sem faixas correndo, sem explosão e sem flutuação (`.reduzido` no `<html>`; `REDUZIDO` no JS).

## Celular: regras que não se quebram
- **Nunca rolar para o lado**, em nenhum momento (a abertura, as faixas, o rodapé). Se algo vazar, conserte a origem; `overflow-x: clip` no `html` e no `body` é só a rede de segurança (`clip`, não `hidden`). As faixas ficam dentro de `.faixa` com `overflow: clip` e a grade delas com `minmax(0, 1fr)`: sem isso a grade cresce com o trilho.
- **O script nunca briga com o dedo.** No toque a rolagem é a do aparelho: o filtro do Lenis devolve `true` para todo evento de toque, os links internos usam `scrollIntoView` no toque (o `lenis.scrollTo` não anda no toque). Nunca cancele o `touchend` (mata o clique de todos os botões) e nunca chame `scrollTo` enquanto o dedo rola.
- **O palco não muda de tamanho a cada quadro.** O canvas é `100lvh`; o `espaco.js` ignora mudança só de altura menor que 120 px no toque (a barra do Safari some e volta). Alturas de seção em `svh`, nunca `100vh` nem `dvh`.
- **O 3D do celular é mais leve**: 14 mil pontos (só a primeira metade de cada forma é baixada), 700 estrelas, DPR até 1,5, sem o passe de tela, a nuvem um pouco mais apagada (`uOpacidade` 0,82, porque o objeto fica atrás do texto em parte da rolagem). A cor é calculada por ponto, não por pixel. Não ligue o passe de tela no celular.
- **A primeira pintura nunca é crua.** CSS por `<link>`, o fundo e a abertura inline e no HTML.
- Composição própria: o objeto no alto da tela, o título e o texto no pé, à esquerda; as faixas em 64 × `--u`; o rodapé em duas colunas, com a palavra em pontos embaixo da linha legal. As poses do celular estão em `CENAS.celular`. A quebra é 760 px.
- Alvos de toque de 44 px. Conferir em 390 × 844, 393 × 659 e 375 × 553 (iPhone com as barras do Safari).

## Como checar
- `npm run build` sem erro e sem aviso de arquivo faltando.
- `npx vite preview`: o primeiro quadro é o preto com "PING 0%"; a porcentagem sobe; o nome vira ponto, o anel abre, a nuvem se junta no satélite e o título sobe; recarregar nunca mostra a página crua; console limpo.
- Página parada no topo, em 1440 × 900, 1440 × 810, 1280 × 720 e 1920 × 1080: título e texto inteiros, satélite inteiro, nada cortado no pé.
- Rolando de cima a baixo, devagar e depressa, e de volta: cada troca abre a nuvem num redemoinho em volta do objeto, sem vir para cima da câmera, e monta a forma seguinte no lugar dela, do lado oposto ao texto; nenhuma troca é pulada e a página nunca trava; as faixas nunca acabam; a palavra do rodapé fica inteira na largura e abaixo da linha legal.
- Mouse: o espaço gira e o cursor abre um vão nos pontos. Teclado: Tab com o contorno verde-limão. Toque em todo botão e link.
- Celular nos três tamanhos (nada rola para o lado, o objeto nunca cobre o título no momento em que a forma assenta) e o `dist/` numa subpasta, com um servidor estático de verdade (o prompt diz como): sem 404.

## Personalizar

Vale para qualquer mudança, agora ou depois.

### As três perguntas
1. É a demo, o site da pessoa, ou peças soltas?
2. Que material ela já tem (o logo e as cores, o que o rastreador dela faz de verdade, os serviços, os contatos, os links da área do cliente e dos apps) e o que falta?
3. O que ela quer manter da demo (a nuvem que vira objetos, o redemoinho da troca, a abertura com o ping, o nome em pontos no rodapé, a câmera que gira com o mouse, as faixas, o cursor)?

### O que muda e onde

Os caminhos são de `src/sections/`, salvo quando dito.

| o quê | onde | precisa de material novo? |
|---|---|---|
| Nome da marca | `topo.html` (`.topo__nome` e o `aria-label`), `abertura.html` (`.abertura__marca`), `rodape.html` (`data-texto`, a palavra em pontos, e a linha legal), o `<title>` e a `description` do `index.html`, o e-mail em `fecho.html` e `rodape.html` | não. Ver "O nome em pontos" |
| Símbolo | o `<svg class="topo__simbolo">` de `topo.html` e `public/marca.svg` (o ícone da aba) | o símbolo dela em SVG; ou o da demo, que é genérico (um ponto com dois arcos de sinal) |
| Hero | `hero.html`: as duas linhas do título (a de cima com `.contorno`) e o parágrafo, com os destaques em `<strong>` | não. O título continua em duas linhas curtas |
| Frase do meio | `sinal.html` | só se o número for o dela (o "30 segundos" é do rastreador da demo) |
| Cobertura, carro, frotas | `cobertura.html`, `carro.html`, `frotas.html`: título (duas linhas, uma em contorno), parágrafo e lista | os dados do serviço dela |
| Fecho | `fecho.html`: as palavras das três faixas (cheia ou `.contorno`, separadas por `<i></i>`), a chamada, o link do WhatsApp (`https://wa.me/55DDDNUMERO`), o telefone e o e-mail | os contatos |
| Rodapé | `rodape.html`: a frase, as quatro colunas, os links dos apps e a linha legal (mantenha o crédito dos modelos 3D enquanto eles estiverem no site) | os links dela |
| Topo | `topo.html`: os quatro links (cada um aponta para o `id` de uma seção) e o botão | não |
| Cores | `tokens.css` (os papéis no `:root` e os temas), o `theme-color` e o `<style>` inline do `index.html` (o fundo da primeira pintura) | não. Para adotar um tema como padrão, copie os papéis dele para o `:root`. As duas cores da nuvem se misturam por soma: escolha duas que fiquem bonitas juntas e uma de destaque que funcione como botão sobre o preto |
| Letras | `--f-titulo` e `--f-texto` em `tokens.css`, os `@import` do Fontsource em `site.css`, as fontes esperadas em `main.js` (`document.fonts.load`) e a fonte da palavra em pontos (`formaDeTexto`, em `src/gl/formas.js`) | só fonte livre para uso comercial; para os títulos, uma condensada pesada |
| Os objetos da nuvem | ver "Os objetos da nuvem" | um modelo 3D (`.glb`) livre para uso comercial |
| Seção nova | um HTML (e um CSS, se precisar) em `src/sections/`, o `@import` do CSS em `site.css`, a marca `<!-- @secao nome -->` no `index.html` e, na `<section>`, um `id`. Para a nuvem ter uma forma nela: `data-forma` na seção, `data-ancora` no bloco de texto e uma pose em `CENAS` | não |

### Os objetos da nuvem
- Os cinco objetos são formas prontas em `public/formas/`, geradas pelo `fonte/formas.mjs` (o `fonte/LEIA.md` explica cada uma e os créditos). Satélite, Terra e pino são geometria escrita no script; o carro e o caminhão, modelos 3D gratuitos. Eles servem a qualquer empresa de rastreamento: a maioria das pessoas não precisa trocar nada.
- **Trocar um objeto** (outro carro, uma moto, um ônibus, uma máquina): um modelo `.glb` livre para uso comercial em `fonte/modelos/`, a linha dele no fim de `formas.mjs`, `npm run formas` e a pose em `CENAS` (`roteiro.js`, no computador e no celular). Modelo simples, de poucas peças, lê melhor em pontos.
- **Mudar a ordem ou o número de objetos**: a lista `FORMAS` em `src/gl/formas.js`, as linhas `grava(...)` de `formas.mjs`, o `data-forma` de cada seção e uma pose para cada nome em `CENAS`. A última forma é sempre a palavra do rodapé (`marca`).
- A pose: `pos` é o centro do objeto (a câmera olha para 0, 0, 0; x positivo é à direita), `rot` o giro em radianos (x, y, z), `escala` o tamanho (a forma vem com a maior meia-medida igual a 1), `onda` a força da explosão na troca que chega nela, `flutua` quanto ela balança (1 é o padrão).
- Diga à pessoa, sem rodeio: os objetos não se "editam" por prompt. Ou ela fica com os da demo, ou acha um modelo 3D livre e roda o script.

### O nome em pontos
- O rodapé escreve em pontos a palavra de `data-texto` (`rodape.html`), na fonte dos títulos, em letras 3D. Nome curto, de uma palavra, de até umas oito letras, ocupa a largura; mais longo, as letras ficam baixas. Para duas palavras, ponha só a principal.
- A pose da palavra é `marca` em `CENAS`: no computador ela fica de ponta a ponta, com as letras passando um pouco da borda de baixo; no celular, inteira, embaixo da linha legal. Nome mais curto ou mais longo pede outra `escala`: confira nos dois aparelhos.

### Regras ao trocar
- Nada de dado inventado como se fosse da pessoa: tempo de atualização da posição, cobertura, bateria reserva, preço, telefone, WhatsApp, e-mail e links dos apps que ela não mandou ficam `[preencher]` (nunca num título).
- Rastreamento não é seguro: não prometa indenização nem "recuperação garantida". Números de recuperação ou de clientes só com os dela, com a fonte.
- Mantenha o que dá o efeito: o preto do espaço, as duas cores da nuvem, a explosão em cada troca, o objeto do lado oposto ao texto, o título em duas linhas com uma delas em contorno, o texto curto e direto.
- Os links da demo não ligam para ninguém: o WhatsApp, o 0800, o e-mail, a área do cliente e os apps são de exemplo. Troque todos e teste cada um antes de publicar.
- Trocou o caminhão ou o carro: troque o crédito da linha legal do rodapé (CC-BY pede o nome do autor; CC0 não pede nada).
- Nada de cidade real na demo; no site da pessoa, use os dados dela.
- Termine com a lista do que ainda é da demo: o nome, o símbolo, os textos das seções, a frase do meio (e o "30 segundos"), as palavras das faixas, os contatos, os links dos apps e da área do cliente, as cores, e os cinco objetos da nuvem.

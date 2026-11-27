# Ping: site de rastreamento veicular com uma nuvem de 28 mil pontos que vira satélite, Terra, carro, caminhão e pino de mapa, explodindo num redemoinho a cada troca

## Antes de começar: pergunte

Antes de escrever qualquer código, faça estas perguntas, uma por vez e em linguagem simples (a pessoa pode não ser programadora):

1. **O que você quer fazer com este site?**
   - **Montar a demo como ela é**, para ver funcionando e trocar depois.
   - **Fazer o meu site** (de rastreamento veicular, ou de um negócio vizinho: proteção veicular, monitoramento 24 horas, gestão de frotas, telemetria, segurança eletrônica, qualquer empresa de tecnologia que se conte com três a cinco objetos) com esta estrutura e este movimento.
   - **Usar só algumas peças** (a nuvem de pontos que monta um objeto e vira outro na rolagem, explodindo num redemoinho; a abertura que é o carregamento de verdade e termina num "ping"; o nome da marca escrito em pontos no rodapé; a câmera que gira o espaço com o mouse; o campo de estrelas em profundidade; as faixas de palavras que correm sozinhas e desaceleram no mouse; o cursor que dá um "ping" no clique) num site que já tenho.
2. Se for o site dela: o nome da empresa, o que ela rastreia (carro, moto, caminhão, frota, máquina, barco), o que o rastreador faz de verdade (de quanto em quanto tempo manda a posição, se usa satélite e celular, se tem bloqueio pelo app, bateria reserva, central de recuperação), os planos ou a forma de cotação, os contatos (0800, WhatsApp, e-mail), o link da área do cliente e dos apps e **que material já tem** (o logo, as cores). Avise desde já:
   - **os objetos da nuvem são formas geradas por um script**: o satélite, a Terra e o pino saem de geometria escrita no código; o carro e o caminhão, de modelos 3D gratuitos. Trocar um objeto pede um modelo 3D livre para uso comercial (`.glb`) e um comando (`npm run formas`): não dá para "pôr o meu carro" por prompt. Os cinco objetos da demo servem a qualquer empresa de rastreamento;
   - **o nome da marca vira a última forma da nuvem**: no rodapé, os pontos escrevem o nome de ponta a ponta. Funciona com nome curto, de uma palavra, de até umas oito letras;
   - **os números do rastreador e os contatos não se inventam**: posição a cada 30 segundos, satélite e 4G, bateria reserva, 0800, WhatsApp e e-mail só com os dela. Sem eles, ficam marcados `[preencher]` ou a frase sai.
3. Se forem peças: quais, e onde está o site que vai recebê-las.

Depois, em qualquer caminho, **monte primeiro a demo completa como descrita abaixo** e confira que ela roda: é o caminho testado e fica de referência. Só então aplique a marca ou extraia as peças, seguindo a seção "Personalizar" do guia. Termine com uma lista curta do que ainda é da demo e do que falta a pessoa mandar.

## A demo

Construa o site da **Ping** (empresa fictícia de rastreamento veicular: rastreador para carro, moto e caminhão, bloqueio pelo app, central de recuperação 24 horas e gestão de frotas). Leia antes o guia do projeto desta pasta (`CLAUDE.md`, ou `AGENTS.md` no Codex e outros agentes: arquitetura, design system, as regras do movimento e do celular, como conferir e como personalizar) e olhe as imagens em `arquivos/conceito/`: são prints do site pronto, o alvo de cada momento, em `-desktop` (1440 × 900) e `-mobile` (390 × 844): `01-hero` (o satélite), `02-passagem` (a nuvem espalhada em volta da câmera, no meio da primeira troca, com a frase do meio), `03-cobertura` (a Terra), `04-carro`, `05-frotas` (o caminhão), `06-fecho` (as faixas por cima do pino), `07-chamada` e `08-rodape` (o nome da marca em pontos).

**Tudo o que o site usa já vem pronto em `arquivos/`:** o `index.html`, o `vite.config.js` (com o plugin que monta as seções), o código inteiro em `arquivos/src/` (as seções em `src/sections/`, cada uma com o HTML e, quase todas, a folha de estilo dela; três folhas em `src/styles/`; o `main.js`; cinco módulos do 3D em `src/gl/` e oito módulos de movimento em `src/motion/`), em `arquivos/public/` o ícone e as formas da nuvem (dez arquivos `.bin` em `public/formas/`) e, em `arquivos/fonte/`, o script que gera as formas, os dois modelos 3D e o contorno dos continentes. Use tudo isso como está: não gere imagem nem modelo novo, não reescreva os módulos, não troque os shaders por uma versão "mais simples" e não rode `npm run formas` na montagem. O trabalho é montar o projeto, instalar as dependências com as versões certas, copiar os arquivos para o lugar e conferir.

A ideia da página: **o espaço visto de perto, onde o sinal do rastreador nasce.** Preto quase absoluto, estrelas em profundidades diferentes e uma nuvem de pontos verde-limão e verde-petróleo que monta, um depois do outro, os objetos do serviço. Três coisas seguram a página, e elas são o produto: os tempos, as curvas e as medidas estão acertados e não se mexem.
- **A nuvem que vira objetos.** Um único conjunto de 28 mil pontos (14 mil no celular) guarda as cinco formas e, presa à rolagem, troca de uma para a outra: satélite no hero, Terra na cobertura, carro, caminhão nas frotas e o pino de mapa com as ondas do "ping" no fecho. No rodapé, os pontos escrevem o nome da marca.
- **O ambiente 3D de verdade.** No meio de cada troca, a nuvem abre até umas 2,3 vezes em volta do objeto, gira como um redemoinho e volta já na forma seguinte; ela se espalha para os lados e para o fundo, nunca para cima da câmera, e o texto da seção lê por cima dela. A câmera gira o espaço com o mouse (no celular, gira sozinha, devagar) e as estrelas de perto andam mais que as de longe.
- **A abertura que é o carregamento.** "PING 0%" conta os bytes das formas de verdade; no fim, o nome se recolhe num ponto, o ponto dá um "ping" (um anel fino que abre até a borda da tela) e, nesse instante, a nuvem espalhada se junta no satélite enquanto a câmera chega de longe.

Nível de acabamento: site de premiação, com cara de empresa de tecnologia séria. Textos curtos e diretos, do jeito que a central fala.

---

## Parte 1 — O site

### Marca e tom
- **Ping** (fictícia: o sinal que localiza), em português do Brasil. Fala de rastreador, bloqueio pelo app, central 24 horas, cerca virtual, frota. Fala com "você", sem jargão de telemetria nos títulos. Nenhuma cidade.
- O símbolo é um ponto com dois arcos de sinal em volta (`public/marca.svg` e o `<svg>` do topo). O e-mail (`central@ping.exemplo`), o 0800 e o link do WhatsApp são de exemplo.
- Cores em papéis (`src/styles/tokens.css`), nunca pelo nome: `--fundo` `#020305` (o espaço), `--texto` `#f3f1ec`, `--apoio` (o texto de apoio, a 64%), `--destaque` `#c6ff3f` (o verde-limão: botão, marcadores e metade da nuvem), `--segunda` `#12b3a2` (o verde-petróleo, a outra metade da nuvem), `--brilho` (onde os pontos se juntam), `--estrela` e `--cta-texto`. A nuvem 3D lê as mesmas variáveis. `?tema=aurora`, `?tema=alerta` e `?tema=prata` trocam a paleta.
- Tipos (pacotes do Fontsource, livres para uso comercial): **Barlow Condensed** 600 em caixa alta nos títulos (500 na frase do meio), com a linha de cima ou a de baixo em contorno (`-webkit-text-stroke`); **Barlow** 300 no texto do hero, no fecho e no rodapé, 400 no corpo e 600 nos destaques.

### O motion da casa (os números)
- **A nuvem** (`src/gl/nuvem.js`): cada ponto guarda as formas na GPU e o shader mistura duas (a de antes e a de depois). A onda da troca é nula nas pontas e tem pico no meio (um seno elevado a 2,2): ela gira os pontos em volta do eixo vertical, escala a forma até 2,3 vezes e joga cada ponto na sua direção própria; o que ela empurra na direção da câmera anda só um quarto, e no pico a nuvem inteira fica 30% mais apagada. Só a abertura começa com a nuvem bem mais aberta (4,6 vezes), envolvendo a câmera. Cada ponto descreve uma volta pequena no próprio ritmo e pisca (o tamanho oscila); perto da câmera cresce até umas 3,5 vezes, com a borda macia, e some antes de tapar a tela (na troca, cresce no máximo 1,8 vez e some a partir de 6,4 unidades da câmera); os pontos do fundo do objeto ficam mais apagados. A cor é por ponto: um ruído 3D que anda no tempo mistura as duas cores em manchas que escorrem pelo objeto, e um ponto em cada seis acende no tom de `--brilho`. Mistura aditiva: onde os pontos se juntam, clareia.
- **O roteiro** (`src/motion/roteiro.js`): cada seção com `data-forma` tem a sua forma e o seu lugar na tela. A forma fica montada enquanto o texto da seção passa pelo meio da tela; entre uma seção e a outra a nuvem troca. A rolagem dá o alvo e o "filme" corre atrás dele com teto de velocidade (0,8 troca por segundo; 2,6 quando a rolagem está muito à frente, num link do menu): um gesto forte nunca pula uma troca. O objeto muda de lado a cada seção (o texto fica do lado oposto) e flutua o tempo todo, em posição e em ângulo (até uns 15°), em ritmos lentos que nunca se repetem juntos; a palavra do rodapé flutua menos.
- **A câmera** (`src/gl/espaco.js`): lente de 56°, a 9,6 unidades do centro (12,5 no celular). O mouse a faz orbitar o centro da cena, até ~15° para os lados e ~8° para cima e para baixo, sempre olhando para ele, com uma inclinação leve, seguindo o mouse com atraso. O cursor abre um vão nos pontos em volta dele, empurra para a frente e arrasta um pouco na direção em que anda.
- **As estrelas** (`src/gl/estrelas.js`): 1.500 pontos (700 no celular) numa casca de 9 a 60 unidades em volta da cena, piscando, girando uma volta lenta com a página inteira.
- **A tela** (`src/gl/tela.js`, só no computador): uma grade fina de pontinhos a cada 5 px que cintilam só onde a imagem está escura, uma vinheta leve e um halo fraco que segue o mouse.
- **A abertura** (`src/motion/abertura.js`): o número segue os bytes das formas e as fontes, com uma curva mínima de 2,1 s; a página fica travada até o fim (é carregamento, não reage à rolagem). Depois: "PING 100%" se recolhe em 0,5 s, o ponto aparece com uma mola, o anel do ping abre até a borda em 1,6 s e, no ping, a nuvem acende em 2,4 s, se junta em 3,4 s e a câmera chega de 28 unidades mais longe em 3,8 s. O título do hero sobe 1 s depois do ping e a rolagem destrava aos 1,6 s. Com `?pronto` ou movimento reduzido, a página abre montada.
- **Entradas por marco**: o título do hero sobe linha por linha de dentro de uma máscara, com um giro leve; os títulos das seções também; parágrafos e listas sobem com fade quando chegam à tela. Cada um entra uma vez, por tempo. Texto nunca fica preso à rolagem.
- **Faixas que correm sozinhas** (`src/motion/faixas.js`): três fileiras de tipos de veículo em sentidos alternados, a 46, 53 e 60 px por segundo; com o mouse por cima, desaceleram até quase parar e voltam. Sem fim e sem buraco, em qualquer largura de tela.
- **Rolagem** (`src/motion/smooth.js` e `guia.js`): Lenis bem solto (assenta em ~1 s depois do gesto), com teto de ~2 telas por segundo (o alvo da roda nunca fica mais que 0,48 tela à frente); no toque, a rolagem é a do aparelho. Barra de rolagem própria, fina, que aparece ao rolar (`scrollbar.js`).
- **Cursor** (`src/motion/cursor.js`, só com mouse): um ponto preso ao mouse e um anel que segue com atraso e cresce sobre o que é clicável; no clique, um anel se abre e some, o "ping" da marca.

### 01 — Abertura
- Preto, "PING 0%" no meio, em Barlow 300, letras bem espaçadas. É o carregamento de verdade (ver acima).

### 02 — Hero (uma tela)
- O topo, fixo: o símbolo e "PING" à esquerda; à direita "Carro e moto", "Frotas", "Cobertura", "Área do cliente" e o botão verde-limão "Fazer cotação". No celular, só o símbolo, o nome e o botão.
- À esquerda, colado na margem: **"NADA SOME" em contorno e "DO MAPA" cheio**, gigantes, em duas linhas, e embaixo "Rastreamento por **satélite e GPS** para carro, moto e caminhão, com **bloqueio pelo app** e **central de recuperação** 24 horas."
- O **satélite** de pontos, grande, em diagonal, ocupando o meio e a direita da tela: corpo, prato, antenas e dois painéis por asa com a grade das células.
- No celular: o satélite no alto e o título e o texto no pé da tela, à esquerda.

### 03 — A frase do meio
- No eixo da página, em caixa alta: "Um sinal a cada 30 segundos, de onde o veículo estiver, direto no seu celular." Ela aparece enquanto o satélite se desfaz num redemoinho e a Terra se forma.

### 04 — Cobertura nacional
- A **Terra** de pontos à esquerda (os continentes cheios, o mar ralo e duas órbitas inclinadas) e, à direita, "COBERTURA" em contorno, "NACIONAL" cheio, um parágrafo e três itens com um ponto verde-limão: "Satélite e 4G no mesmo aparelho", "Posição nova a cada 30 segundos", "Bateria reserva se cortarem o fio".

### 05 — Carro e moto
- "CARRO" cheio e "E MOTO" em contorno à esquerda, um parágrafo e quatro itens ("Localização em tempo real", "Bloqueio pelo celular", "Cerca virtual com alerta", "Histórico de trajetos"); o **carro** (um SUV) de pontos à direita, em três quartos.

### 06 — Gestão de frotas
- O **caminhão** de baú de pontos à esquerda, com a cabine virada para o texto; à direita "GESTÃO" em contorno, "DE FROTAS" cheio, um parágrafo e quatro itens ("Telemetria e consumo", "Jornada do motorista", "Rotas e paradas", "Relatórios por veículo").

### 07 — Fecho
- O **pino de mapa** de pontos no meio, com o furo e quatro ondas do "ping" no chão. Por cima dele, **três faixas de palavras gigantes** correndo em sentidos alternados, cada palavra cheia ou em contorno, separadas por pontos verde-limão: "Carros, Motos, Caminhões, Vans", "Ônibus, Carretas, Máquinas, Utilitários", "Tratores, Barcos, Frotas, Jet skis".
- Logo abaixo, centrado: "COTAÇÃO EM DOIS MINUTOS", **"Chamar no WhatsApp" grande e fino** (o link) e "0800 000 0000 · central@ping.exemplo".

### 08 — Rodapé (uma tela)
- A nuvem deixa o pino e **escreve "PING" em pontos 3D**, de ponta a ponta, no pé da tela (as letras passam um pouco da borda de baixo). A palavra vem do atributo `data-texto` do rodapé, com a fonte dos títulos.
- Em cima: a frase "Rastreamento veicular com central própria, 24 horas por dia, todos os dias do ano." e quatro colunas (Rastreamento, Empresa, Central 24 h, Baixe o app, com os botões "iPhone" e "Android"); a linha legal, com o crédito dos modelos 3D e do mapa, logo acima da palavra.

### Interações e acessibilidade
- Todo clicável tem hover (só com mouse), foco visível (contorno verde-limão) e resposta ao clique e ao toque: o botão ganha um fundo claro que sobe de baixo e um anel verde-limão, e encolhe no clique; os links do topo ganham um fio que corre da esquerda; o símbolo gira um quarto de volta; o link grande do fecho ganha a cor e o fio cresce até a largura toda; as faixas desaceleram e as palavras acendem.
- Link "Pular para o conteúdo" no foco do teclado. O canvas é decorativo (`aria-hidden`).
- `prefers-reduced-motion`: sem a coreografia da abertura, sem Lenis, sem faixas correndo, sem explosão e sem flutuação: as formas só se misturam.

---

## Parte 2 — Como construir (stack)

- **Vite sem framework**: HTML, CSS e JS puros. Crie o arquivo `package.json` escrevendo-o direto (não use `npm init` nem um template do `npm create`, que trazem campos e arquivos a mais), com `"type": "module"`, `"private": true` e os scripts `"dev": "vite"`, `"build": "vite build"`, `"preview": "vite preview"` e `"formas": "node fonte/formas.mjs"` (nome e versão à sua escolha), e instale com versão travada, escrito por extenso (`npm install`, não `npm i`), um comando por linha:
  - `npm install -E three@0.187.0 gsap@3.15.1 lenis@1.3.27 @fontsource/barlow@5.3.0 @fontsource/barlow-condensed@5.3.0`;
  - `npm install -E -D vite@8.3.8 @gltf-transform/core@4.5.1` (dependências de desenvolvimento: o Vite e o leitor de `.glb` que o `fonte/formas.mjs` usa para gerar as formas de novo).
- **Copie os arquivos** com `cp` (as pastas inteiras de uma vez, um comando por linha, sem encadear com `&&`: em sessões com permissões restritas, comando composto pede aprovação):

  | de | para |
  |---|---|
  | `arquivos/index.html` | a raiz |
  | `arquivos/vite.config.js` | a raiz (o plugin `secoes` troca cada `<!-- @secao nome -->` por `src/sections/nome.html`; `base: './'`: o `dist/` abre em qualquer pasta da hospedagem) |
  | `arquivos/src/` (a pasta inteira) | `src/` |
  | `arquivos/public/` (a pasta inteira) | `public/` |
  | `arquivos/fonte/` (a pasta inteira) | `fonte/` (o script das formas grava em `public/formas/` a partir da pasta onde está, por isso mora na raiz) |

  Os comandos, da raiz do projeto: `cp arquivos/index.html .`, `cp arquivos/vite.config.js .`, `cp -R arquivos/src src`, `cp -R arquivos/public public` e `cp -R arquivos/fonte fonte` (sem barra no fim do nome da pasta). Copie antes de existir uma pasta `src/`, `public/` ou `fonte/` na raiz (senão o `cp -R` cria `src/src/`); se alguma já existir de uma tentativa anterior, apague-a antes de copiar. A pasta `arquivos/` continua onde está: não entra no site nem no `dist/`.

  Confira depois da cópia: `src/main.js`; `src/gl/` com 5 módulos (`espaco.js`, `estrelas.js`, `formas.js`, `nuvem.js`, `tela.js`); `src/motion/` com 8 (`abertura.js`, `cursor.js`, `faixas.js`, `guia.js`, `marcos.js`, `roteiro.js`, `scrollbar.js`, `smooth.js`); `src/sections/` com 16 arquivos (`abertura`, `topo`, `hero`, `sinal` e `fecho` e `rodape` com o HTML e o CSS; `cobertura.html`, `carro.html` e `frotas.html`, que dividem o `cena.css`); `src/styles/` com `site.css`, `tokens.css` e `base.css`; `public/marca.svg`; `public/formas/` com 10 arquivos (`satelite`, `terra`, `carro`, `caminhao` e `pino`, cada um em `-a.bin` e `-b.bin`); `fonte/formas.mjs`, `fonte/LEIA.md`, `fonte/modelos/` (`suv.glb` e `caminhao-bau.glb`) e `fonte/dados/ne_50m_land.geojson`.
- **CSS numa folha só, por `<link>`**: o `arquivos/index.html` já traz, no `<head>`, o script que liga o tema (`?tema=`) e as classes `js` e `reduzido` antes de qualquer arquivo, o fundo preto e a abertura inline, e depois `<link rel="stylesheet" href="/src/styles/site.css">` (as fontes do Fontsource, os tokens e as seções por `@import`). Mantenha assim e nunca importe CSS pelo JS: no dev do Vite ele chega depois dos módulos e a página aparece crua por um instante a cada recarregamento.
- **Travas da primeira pintura, não tire nenhuma**: a abertura ("PING 0%") já está no HTML, não é injetada pelo JS; os textos que entram por marco ficam escondidos só com a classe `js`, que cai sozinha em 5 s se o script não subir (aí a página aparece inteira, sem a nuvem); o canvas é criado no HTML.
- **Não rode `npm run formas` na montagem da demo.** As formas já estão prontas em `public/formas/`; o script só serve quando um objeto da nuvem mudar (ver o guia). A sexta forma, o nome no rodapé, o site gera sozinho.
- Leia o cabeçalho dos módulos antes de mexer em qualquer coisa: cada um explica o que faz. O mapa de cada arquivo está no guia.
- `arquivos/conceito/` não entra no site.
- No fim:
  - `npm run build` passa sem erro e sem aviso de arquivo faltando; o `dist/` sai com `index.html`, `marca.svg`, `formas/` (10 arquivos) e `assets/` (o JS em pedaços, o CSS e as fontes);
  - `npx vite preview` abre o site: o primeiro quadro é o preto com "PING" e a porcentagem subindo; no fim, o nome vira um ponto, o anel abre até a borda, a nuvem espalhada se junta no satélite e o título sobe; o console fica limpo e recarregar nunca mostra a página sem estilo; `?tema=aurora`, `?tema=alerta` e `?tema=prata` trocam a paleta (a nuvem junto) e `?pronto` abre com tudo montado;
  - com a página parada no topo, em 1440 × 900, 1440 × 810, 1280 × 720 e 1920 × 1080: o título e o texto inteiros à esquerda, o satélite inteiro no meio e à direita, sem cortar nas bordas; com o mouse, o espaço gira (o satélite e as estrelas mudam de ângulo) e o cursor abre um vão nos pontos;
  - rolando devagar e depressa, e de volta: a cada seção a nuvem se abre num redemoinho em volta do objeto, sem vir para cima da câmera nem tapar o texto, e monta a forma seguinte (satélite, Terra, carro, caminhão, pino) do lado oposto ao texto, sem nunca pular uma troca nem travar; a frase do meio aparece no meio da primeira explosão; as faixas do fecho correm sem fim e desaceleram com o mouse; no fim, os pontos escrevem "PING" no pé da tela, abaixo da linha legal;
  - com o teclado: o Tab passa pelo topo, pelos links e botões, com o contorno verde-limão visível; o primeiro Tab mostra "Pular para o conteúdo";
  - no celular (390 × 844, e também em telas baixas, 393 × 659 e 375 × 553) nada rola para o lado em nenhum momento: o objeto no alto da tela e o texto no pé, as faixas cortadas nas bordas, o rodapé em duas colunas com a palavra embaixo da linha legal; os botões respondem ao toque;
  - o `dist/` sobe em qualquer hospedagem estática, inclusive numa subpasta. Confira com um servidor estático de verdade, não com o `vite preview` (ele devolve o `index.html` para qualquer caminho e esconde arquivo faltando): crie uma pasta de teste ao lado da pasta do projeto, com um nome que não seja o do projeto (por exemplo `../ping-servidor-teste/`), copie o `dist/` para dentro dela com o nome `site/` (`cp -R dist ../ping-servidor-teste/site`), rode `python3 -m http.server 8765` dentro da pasta de teste (ou outra porta, se essa estiver ocupada), abra `http://localhost:8765/site/` e confira o console sem nenhum 404, a abertura e a nuvem chegando. Sem navegador, faça essa parte pelo terminal, pedindo cada arquivo com `curl -I http://localhost:8765/site/<caminho>` e conferindo que todos respondem 200. Guarde a lista num arquivo dentro da pasta de teste, um caminho por linha, e percorra com `while read f; do curl -sI "http://localhost:8765/site/$f" | head -1; done < lista.txt` (no zsh, um `for` sobre uma variável não separa as linhas). A lista sai de três lugares: (1) o que a página cita, com `grep -oE '(assets/[A-Za-z0-9._-]+|marca\.svg)' dist/index.html | sort -u`; (2) as formas, que o JS baixa, com `ls dist/formas | sed 's|^|formas/|'`; (3) os pedaços de JS e as fontes, com `ls dist/assets | sed 's|^|assets/|'`. Junte os três no `lista.txt` com `>` no primeiro comando e `>>` nos outros dois (o JS e o CSS que a página cita aparecem duas vezes: tudo bem). São 46 arquivos diferentes: o `marca.svg`, as 10 formas e os 35 de `assets/`. `href="#…"`, `tel:`, `mailto:` e o link do WhatsApp não entram. Depois derrube o servidor e apague a pasta de teste;
  - as conferências de tela (a abertura, a rolagem, o mouse e o teclado, o celular) pedem um navegador. Se você não tiver como ver a página, abra o site para a pessoa e confira com ela, item por item, em vez de dar por conferido; se não houver ninguém para olhar, termine dizendo com todas as letras o que ficou sem conferir.

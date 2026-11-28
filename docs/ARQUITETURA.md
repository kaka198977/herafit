# Arquitetura — HeraFit

Este documento descreve **como o HeraFit é construído**, as decisões por trás de cada camada e os trade-offs assumidos. O público-alvo é a banca avaliadora e qualquer desenvolvedor que venha a dar manutenção no projeto.

---

## 1. Visão geral

O HeraFit é uma **SPA (Single Page Application) estática**: um único `index.html` carrega todos os scripts e a navegação acontece por hash (`#/rota`). Não existe servidor de aplicação, banco remoto ou processo de build.

```mermaid
flowchart TB
    subgraph Navegador
        UI["Camada de apresentação<br/>index.html + styles/main.css + js/views/*"]
        APP["Núcleo da aplicação<br/>js/app.js<br/>roteador · navegação · modais · PWA"]
        STORE["Domínio<br/>js/store.js<br/>regras · cálculos · persistência"]
        DATA["Conteúdo estático<br/>js/data.js<br/>exercícios · alimentos · esportes · quadras"]
        COACH["Coach IA<br/>js/coach.js<br/>intenções · respostas"]
        LS[("localStorage<br/>herafit.state.v1")]
        SW["Service Worker<br/>sw.js · Cache API"]
    end

    UI -->|eventos do usuário| APP
    APP -->|render / mount| UI
    APP -->|chamadas de domínio| STORE
    COACH -->|consulta dados e histórico| STORE
    APP -->|pergunta do usuário| COACH
    STORE -->|leitura de catálogo| DATA
    STORE <-->|load / save| LS
    SW -.->|assets em cache| UI
```

**Princípio central:** a camada de apresentação **não guarda estado de negócio**. Ela lê do `Store`, desenha HTML e devolve eventos. Tudo que precisa sobreviver a um *reload* vive no `Store`.

---

## 2. Camadas

### 2.1 Conteúdo — `js/data.js`

Base de dados local, somente leitura em tempo de execução:

| Estrutura | Conteúdo |
| --- | --- |
| `IMG` | mapa de caminhos das fotos (hero, grupos, refeições, esportes, quadras). |
| `EXERCISES` | 58 exercícios: `id`, `name`, `group`, `equipment`, `level`, `steps[]`, `tip`. |
| `FOODS` | 77 alimentos com macros por 100 g. |
| `SPORTS` | 8 modalidades com `kpm` (kcal por minuto por kg de referência). |
| `COURTS` | 4 quadras com metadados (piso, cobertura, capacidade, preço, comodidades). |
| `MEALS`, `WEEKDAYS` | constantes de domínio usadas pelo `Store` e pelas views. |

Manter o catálogo separado permite trocar conteúdo sem tocar em regra de negócio — e é o ponto natural para, no futuro, virar uma API.

### 2.2 Domínio — `js/store.js`

Um módulo IIFE que expõe um único objeto `Store`. Responsabilidades:

1. **Estado** (`state`) com `get state()` somente leitura por referência.
2. **Persistência**: `load()`, `save()`, `reset()`, `exportJSON()`, `importJSON()`.
3. **Cálculos**: TMB, TDEE, metas, IMC, 1RM, volume, score diário, pontos, streak.
4. **Casos de uso**: sessão de treino, diário alimentar, esportes, reservas, ligas, gerador de plano.

O módulo é **stateful, mas determinístico nas contas**: as funções de cálculo não dependem de tempo real além do necessário, o que permite testá-las sem mocks.

```mermaid
sequenceDiagram
    participant U as Usuário
    participant V as View (ex.: dietas.js)
    participant S as Store
    participant L as localStorage

    U->>V: seleciona alimento e quantidade
    V->>S: addFood(data, meal, food, grams)
    S->>S: day(key) → push(entry com macros recalculadas)
    S->>L: save()
    S-->>V: entry
    V->>S: dayTotals(key) / goals()
    S-->>V: totais e metas
    V->>V: re-render do painel e do diário
```

### 2.3 Núcleo — `js/app.js`

| Responsabilidade | Detalhes |
| --- | --- |
| **Roteamento** | Lê `location.hash`, resolve `Views[rota]`, chama `render()` e `mount()`. Rota inválida cai em `dashboard`. |
| **Navegação** | Sidebar (desktop) e barra inferior (mobile) geradas a partir de uma lista única de rotas; `aria-current="page"` na rota ativa. |
| **Modais** | `openModal(html, onMount)` / `closeModal()` / `confirmModal()`, com armadilha de foco, restauração de foco e fechamento por `Esc`. |
| **Utilitários** | `esc()` (escape de HTML), `icon()` (SVG inline), `bgImage()` (URLs resolvidas no documento, não no CSS), `downloadFile()`, `avatarHTML()`. |
| **PWA** | Registro do service worker, captura de `beforeinstallprompt` e botão de instalação no Perfil. |

**Ciclo de renderização:**

```mermaid
flowchart LR
    A["hashchange"] --> B{rota mudou?}
    B -- sim --> C["fecha modais abertos"]
    C --> D["Views[rota].render(viewEl)"]
    B -- não --> E["mantém modais"]
    D --> F["Views[rota].mount(viewEl)"]
    F --> G["bind de eventos"]
```

Re-renderizar apenas na troca de rota (e não a cada mutação) mantém o modelo simples: cada view é dona do seu DOM entre navegações. Updates parciais (um item de refeição, um check de série) são feitos pontualmente na própria view.

### 2.4 Apresentação — `js/views/*.js`

Uma view por tela, cada uma expondo `render()` e `mount()`:

| Arquivo | Tela | Destaques |
| --- | --- | --- |
| `onboarding.js` | Primeiro acesso | wizard de 3 passos, validação, geração de plano |
| `coach.js` | Coach IA | painel de contexto, cartões de partida, chat, ações diretas, histórico |
| `dashboard.js` | Início | treino do dia, score, macros, liga, esportes |
| `treinos.js` | Treinos | fichas com miniaturas, editor e gerador |
| `sessao.js` | Sessão | cronômetro, séries, descanso, resumo, progressão |
| `dietas.js` | Dietas | diário, macros, água, seletor de alimentos com foto |
| `esportes.js` | Esportes | registro detalhado, semana, quadras e reservas |
| `progresso.js` | Progresso | abas, gráficos, recordes, medidas, CSV |
| `competicoes.js` | Liga | ranking, criação de competição |
| `biblioteca.js` | Biblioteca | foto por exercício, busca, filtros e detalhe |
| `agenda.js` | Agenda | treinos da semana, reservas e esportes |
| `perfil.js` | Perfil | dados, metas, backup, demonstração, PWA |

**Componentes de formulário próprios.** Os seletores de perfil e onboarding não usam `<select>` nativo: `seg-pills` (grupos de 2 a 6 opções) e `opt-grid`/`opt-card` (nível de atividade com ícone e descrição) mantêm um `<input type="hidden">` com o mesmo `id`, de modo que a regra de salvar continue lendo `#pActivity`, `#pDays` etc. sem alterações. O estado visual usa `aria-checked` e `role="radio"`, preservando teclado e leitores de tela.

### 2.5 Coach IA — `js/coach.js`

Motor de conversação **local e determinístico**. Não há chamada de rede, chave de API nem modelo externo: o assistente interpreta a pergunta e monta a resposta consultando o `Store`.

**Camada de apresentação (`js/views/coach.js`).** A tela abre com um painel de quatro cartões de contexto — treinos da semana, calorias restantes, água do dia e posição na liga. Cada cartão mostra o número principal, um subtítulo com a meta e um indicador visual: um **sparkline** dos últimos 7 dias (série montada em SVG inline, sem biblioteca) ou um **anel de progresso** feito com `conic-gradient`. Os dados saem direto do `Store` (`weekWorkouts`, `planFor`, `goals`, `dayTotals`, `compLeaderboard`), sem nenhuma estrutura nova persistida. Abaixo ficam os cartões de partida (pergunta pronta em um toque) e a conversa. O clique na tela é tratado por **um único listener delegado**, guardado por container: como as views re-renderizam no mesmo nó `#view`, religar o listener a cada `mount()` acumularia handlers e duplicaria perguntas — o guarda `boundRoot` evita exatamente esse bug.

```mermaid
flowchart LR
    Q["Pergunta do usuário"] --> N["normalização<br/>(minúsculas, sem acentos)"]
    N --> D{"detecção de intenção<br/>palavras-chave ponderadas"}
    D -->|"treino, carga, dieta,<br/>liga, quadra…"| H["handler da intenção"]
    H --> S["consulta ao Store<br/>histórico, metas, plano, ranking"]
    S --> R["resposta formatada<br/>+ sugestões + ações"]
    D -->|"nenhuma correspondência"| F["fallback com exemplos"]
```

**Como funciona a detecção:**

1. O texto é normalizado (minúsculas, sem acentos, sem pontuação).
2. Cada intenção tem um conjunto de palavras-chave; a pontuação soma o tamanho da palavra e o número de termos (frases valem mais).
3. Assuntos explícitos recebem reforço: `proteína` e `água` sobem acima de "quanto falta"; esporte + calorias tem prioridade máxima.
4. A intenção de maior pontuação é executada; sem correspondência, cai no fallback com sugestões.

**Intenções implementadas (18 + fallback):** saudação, ajuda, treino do dia, calorias, proteína, água, refeição, carga, execução, substituição, plano, semana, evolução, liga, quadra, esporte, score e motivação — além do fallback com sugestões.

**Contrato:**

```js
Coach.reply("quanto falta de calorias?")
// → { intent: "calories", text: "Faltam **1.032 kcal**…", chips: [...], actions: [{ label, route }] }
```

O texto usa um subconjunto de markdown (`**negrito**`, `*itálico*`, quebras de linha) renderizado com escape de HTML na view. As ações podem navegar (`route`) ou iniciar uma sessão (`start`).

**Privacidade:** como o motor é local, perguntas e dados nunca saem do navegador — coerente com a RNF-05. Quando o usuário habilita a IA avançada (seção 2.6), apenas um resumo estruturado é enviado ao provedor escolhido; o motor local continua sendo o padrão e o *fallback*.

### 2.6 IA avançada (LLM) — `js/ai.js`

Camada **opcional** que dá respostas abertas ao Coach usando um modelo de linguagem — sem backend e sem chave embutida no código: o usuário conecta a **própria chave**.

```mermaid
flowchart LR
    U["Pergunta"] --> C["ai.js: chat()"]
    C --> P["system prompt<br/>+ retrato do usuário (JSON)"]
    P --> F["POST /chat/completions<br/>stream: true"]
    F -->|"tool_calls"| T["runTool()<br/>consulta dados / exercícios /<br/>alimentos / treino"]
    T --> F
    F -->|"content (SSE)"| R["view: streaming no balão"]
    R --> S["Store.addCoachMessage(source: ai)"]
```

- **Provedores:** qualquer API compatível com OpenAI (`chat/completions`). Já vêm configurados Google Gemini (`/v1beta/openai`), Groq, OpenRouter e OpenAI; “Outro” aceita Ollama, LM Studio e gateways próprios.
- **Configuração:** `localStorage["herafit.ai.v1"]` com `{ provider, model, key, base, mode }`. A chave nunca é registrada em log nem sai do navegador a não ser no cabeçalho `Authorization` da chamada ao provedor escolhido.
- **Contexto:** `snapshot()` monta um retrato compacto (perfil, metas, hoje, treino do dia, últimos treinos, recordes, liga, esportes, quadras) e ele entra no *system prompt* junto das regras de segurança (idioma, limite de 200 palavras, não prescrever medicamentos, avisar sobre procurar profissional em caso de dor/lesão).
- **Ferramentas (function calling):** `consultar_dados(secao)`, `buscar_exercicio(termo)`, `calcular_alimento(alimento, gramas)` e `montar_treino(dias, objetivo, local, nivel)`. Executam no navegador e devolvem JSON; o laço é limitado a **3 rodadas** por pergunta. Modelos Gemini 3 exigem que o `thought_signature` devolvido junto da chamada de ferramenta seja reenviado na rodada seguinte — o app preserva esse campo (e o descarta para provedores que não o conhecem).
- **Streaming:** leitura de SSE com `ReadableStream`, atualização incremental do balão e botão **Parar** (`AbortController`), com *timeout* de 60 s.
- **Resiliência:** 401/403/404/429 e falhas de CORS viram mensagens em português; no 404 a mensagem sugere os modelos válidos do provedor; a view oferece **tentar de novo** ou **responder no modo local**.
- **Modo:** `mode` (`ai`/`local`) permite desligar a IA sem apagar a chave; sem configuração, o app nunca chama a rede.

O `AI` expõe funções puras (`snapshot`, `systemPrompt`, `runTool`, `endpoint`, `maskedKey`) cobertas por **10 testes** — o transporte é a única parte que depende de rede.

### 2.7 Fotos de movimento — `js/exphotos.js` + `assets/ex/`

Cada exercício tem uma **foto real de alguém executando o movimento** — nada de ícone genérico repetido nem desenho.

```mermaid
flowchart LR
    E["Exercício"] --> M["mapa exId → assets/ex/exId.jpg"]
    M --> I["&lt;img&gt; com object-fit: cover"]
    I --> C["card, hero do modal e miniaturas"]
    M -.fallback.-> G["foto do grupo muscular"]
```

- O acervo tem **58 fotos (720×480)**, recortadas para o movimento, totalizando ~2,3 MB.
- `exercisePhoto(ex)` devolve o caminho da foto e, quando não há imagem, cai na **foto do grupo muscular** — nenhum card fica vazio.
- `exercisePhotoCredit(ex)` expõe a atribuição obrigatória das fotos de terceiros; o modal da biblioteca mostra a linha “Foto: autor · licença” quando existe.
- As imagens usam `loading="lazy"` e entram no **precache do service worker**, mantendo o app 100% offline.
- A cor do grupo muscular continua identificando o card (borda no hover, faixa inferior e chips).

A suíte automatizada verifica que **todos** os exercícios têm foto mapeada, que não há arquivos repetidos, que o *fallback* por grupo funciona e que os créditos obrigatórios estão registrados.

### 2.8 Fotos de alimentos — `js/foodphotos.js` + `assets/food/`

Cada um dos **77 alimentos** da base tem uma foto real, recortada em 360×360.

```mermaid
flowchart LR
    F["Alimento"] --> M["mapa foodId → assets/food/foodId.jpg"]
    M --> T["miniatura no seletor (42px)"]
    M --> R["item da refeição (34px)"]
    M --> Q["cabeçalho do modal de porção (54px)"]
    M -.sem foto (alimento do usuário).-> B["selo com a cor da categoria"]
```

- `foodPhoto(food)` devolve o caminho da foto ou `null` — alimentos criados pelo usuário (`customFoods`) caem no selo colorido com a sigla da categoria, então nenhum item fica sem identificação visual.
- A cor da categoria continua presente como um **ponto** sobre a miniatura (`--cat`), preservando a leitura por grupo (proteína, carbo, fruta…).
- As imagens usam `loading="lazy"` e entram no **precache do service worker**, mantendo o diário funcional offline.
- Créditos e licenças ficam em [`assets/food/credits.json`](../assets/food/credits.json) e em [`REFERENCIAS.md`](REFERENCIAS.md).

A suíte automatizada garante cobertura total, unicidade dos arquivos, o comportamento de `foodPhoto` e que a base usada pelo seletor é exatamente a base com fotos.

### 2.9 Gráficos — `js/charts.js`

`Charts.line(canvas, opts)` e `Charts.bars(canvas, opts)` desenham em Canvas 2D:

- escala por `devicePixelRatio` (nítido em telas retina);
- *empty state* textual quando não há dados;
- linha de meta opcional;
- rótulos do eixo X ancorados no último ponto (evita colisão em telas estreitas).

---

## 3. Persistência

```mermaid
stateDiagram-v2
    [*] --> Carregando
    Carregando --> Migrando: existe arenafit.state.v1
    Carregando --> Pronto: existe herafit.state.v1
    Migrando --> Pronto
    Carregando --> Padrao: nada salvo
    Padrao --> Pronto: save() inicial
    Pronto --> Salvo: qualquer mutação
    Salvo --> Pronto
```

- **Chave atual:** `herafit.state.v1`.
- **Chave legada:** `arenafit.state.v1` (migrada automaticamente na primeira carga).
- **Normalização:** campos ausentes ganham *defaults*; arrays inválidos são reconstruídos; competições antigas com o título `"Rei do Volume"` são renomeadas para `"Desafio de Carga"`.
- **Falha de escrita:** `save()` retorna `false` (ex.: cota cheia) e as operações que dependem disso — como adicionar foto — desfazem a mudança.
- **Backup:** `exportJSON()`/`importJSON()` permitem mover o estado entre navegadores.

Detalhes do formato em [`MODELO-DE-DADOS.md`](MODELO-DE-DADOS.md).

---

## 4. PWA e offline

```mermaid
flowchart TD
    N["Navegação (documento)"] --> NF["network-first<br/>fallback: index.html em cache"]
    J["JS / CSS / manifest"] --> NF2["network-first<br/>fallback: cache"]
    I["Imagens e ícones"] --> CF["cache-first<br/>revalidação em segundo plano"]
```

- `manifest.webmanifest` define nome, cores, ícones 192/512/180 e modo `standalone`.
- `sw.js` mantém o cache `herafit-v17` com os 198 arquivos essenciais.
- A estratégia **network-first para código** garante que uma alteração de CSS/JS chegue ao usuário na próxima recarga; **cache-first para imagens** mantém a abertura rápida e o app funcional sem rede.
- O service worker só é registrado em `http:`/`https:` — em `file://` o app continua funcionando, apenas sem instalação.

---

## 5. Acessibilidade e responsividade

| Recurso | Implementação |
| --- | --- |
| Navegação por teclado | link "Ir para o conteúdo", `:focus-visible` com contorno de alto contraste |
| Modais | `role="dialog"`, `aria-modal`, foco inicial, ciclo de tabulação e restauração do foco anterior |
| Rota atual | `aria-current="page"` nos links de navegação |
| Feedback dinâmico | `aria-live="polite"` em resumos e no runner de testes |
| Movimento | bloco `@media (prefers-reduced-motion: reduce)` desativa animações |
| Contraste | paleta escura com texto ≥ 4,5:1 nas superfícies principais |
| Layout | sidebar a partir de 900 px; barra inferior e cards empilhados abaixo disso |
| Toque | alvos ≥ 44 px nas ações principais |

---

## 6. Desempenho

- **Sem framework**: nenhum runtime de UI; o custo é o HTML gerado por template string.
- **Imagens locais** (~1,8 MB no total) com `loading="lazy"` nos catálogos e heróis.
- **Gráficos** desenhados uma vez por montagem, com DPR tratado — sem re-render contínuo.
- **Persistência** serializa o estado inteiro a cada mutação: aceitável para o volume do app (dezenas de KB) e simples de auditar. Em um cenário multi-dispositivo, seria o primeiro ponto a migrar para escrita incremental + backend.
- **Fontes do sistema**, eliminando requisições externas e *flash* de fonte.

---

## 7. Segurança

- Não há backend nem credenciais; a superfície de ataque se limita ao próprio navegador.
- Todo texto vindo do usuário (nome, título de liga, observações) passa por `esc()` antes de entrar no HTML.
- O `serve.ps1` normaliza o caminho e bloqueia *path traversal* (`GetFullPath` + verificação de prefixo do diretório raiz).
- Não há `eval`, `innerHTML` com dado não escapado, nem dependências de terceiros.

---

## 8. Trade-offs assumidos

| Ganho | Custo |
| --- | --- |
| Instalação zero e execução em `file://` | sem módulos ES, sem bundler, sem tree-shaking |
| Estado simples e auditável | sem atualização reativa granular; re-render por rota |
| Nenhum dado sai do dispositivo | sem sincronização, login ou ligas reais |
| Gráficos próprios | menos recursos que uma lib dedicada (sem tooltips/zoom) |
| Testes em navegador, sem runner externo | sem cobertura de código automatizada |

---

## 9. Como evoluir

1. **Extrair as regras para um módulo testável em Node** (o `Store` já é uma IIFE isolada; basta um adaptador de `localStorage`).
2. **Substituir `data.js` por uma API** mantendo o mesmo contrato de objetos.
3. **Adicionar backend + auth**: o estado já é serializável em JSON, o que simplifica um endpoint de sincronização.
4. **Trocar o roteador por History API** se for necessário SEO ou URLs limpas.
5. **Adicionar Playwright** reaproveitando o roteiro manual de [`PLANO-DE-TESTES.md`](PLANO-DE-TESTES.md).
6. **Modelo local no dispositivo** (WebGPU/WebLLM): respostas abertas sem rede e sem chave, reaproveitando o mesmo contrato de `chat()`.

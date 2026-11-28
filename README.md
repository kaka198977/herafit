# HeraFit

<img src="assets/brand/herafit-logo.png" alt="HeraFit" width="220">

**Treinos, dietas, esportes e ligas em um único app — feito para o Trabalho de Conclusão de Curso.**

HeraFit é uma aplicação web de acompanhamento fitness que integra musculação, nutrição, esportes coletivos, reserva de quadras e competições gamificadas. Roda 100% no navegador, sem servidor, sem cadastro e sem dependências externas — os dados ficam no `localStorage` do próprio usuário.

![Dashboard do HeraFit](docs/img/02-dashboard.png)

**Integrantes:** Ana Vitória Maria da Costa · Cauã Roberto Maciel · Gabriel Kaique Correia da Luz · Isadora Barbosa · Isadora Rodrigues de Lima · Thomas Francisco Spitzner

---

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Capturas de tela](#capturas-de-tela)
- [Funcionalidades](#funcionalidades)
- [Como executar](#como-executar)
- [Testes automatizados](#testes-automatizados)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Decisões de engenharia](#decisões-de-engenharia)
- [Privacidade e dados](#privacidade-e-dados)
- [Limitações e trabalhos futuros](#limitações-e-trabalhos-futuros)
- [Apresentação e defesa](#apresentação-e-defesa)
- [Documentação](#documentação)
- [Referências](#referências)

---

## Sobre o projeto

A maioria dos apps de academia resolve uma parte do problema: contam séries ou contam calorias. O HeraFit parte de uma pergunta diferente — **como manter o aluno engajado fora da musculação?** — e conecta quatro frentes que normalmente vivem separadas:

1. **Treino de força** com fichas, execução guiada, sobrecarga progressiva e recordes.
2. **Nutrição** com metas calculadas por fórmula, diário alimentar e hidratação.
3. **Esporte e quadra**, porque cardio também é treino (e porque a academia tem quadra).
4. **Liga**, que transforma consistência em ranking e disputa saudável.

O resultado é um produto que conversa com o dia a dia de quem usa academia, joga futebol no fim de semana e quer entender se está evoluindo.

### Objetivo acadêmico

Demonstrar, em um artefato de software real e utilizável, a aplicação integrada de:

- levantamento e priorização de requisitos funcionais e não funcionais;
- arquitetura em camadas com separação entre dados, estado, regras de negócio e apresentação;
- persistência local com versionamento e migração de dados;
- acessibilidade (WCAG 2.1 AA como referência), responsividade e instalação como PWA;
- estratégia de testes automatizados e validação manual documentada.

---

## Capturas de tela

| Treinos | Sessão em andamento |
| --- | --- |
| ![Treinos](docs/img/03-treinos.png) | ![Sessão](docs/img/04-sessao.png) |

| Dietas | Esportes e quadras |
| --- | --- |
| ![Dietas](docs/img/07-dietas.png) | ![Esportes](docs/img/08-esportes.png) |

| Liga e ranking | Progresso com gráficos |
| --- | --- |
| ![Liga](docs/img/09-liga.png) | ![Progresso](docs/img/06-progresso-treinos.png) |

| Refeições | Adicionar alimento |
| --- | --- |
| ![Refeições](docs/img/22-refeicoes.png) | ![Adicionar alimento](docs/img/23-adicionar-alimento.png) |

| Gerador de plano | Resumo pós-treino |
| --- | --- |
| ![Gerador](docs/img/14-gerador.png) | ![Resumo](docs/img/16-resumo-treino-final.png) |

| Coach IA (local) | IA avançada (com a chave do usuário) |
| --- | --- |
| ![Coach](docs/img/19-coach.png) | ![IA avançada](docs/img/21-ia-setup.png) |

| Onboarding | Mobile |
| --- | --- |
| ![Onboarding](docs/img/01-onboarding.png) | ![Mobile](docs/img/13-mobile-dashboard.png) |

| Biblioteca com fotos | Perfil com seletores |
| --- | --- |
| ![Biblioteca](docs/img/10-biblioteca.png) | ![Perfil](docs/img/12-perfil.png) |

Mais imagens em [`docs/img`](docs/img).

### Trechos de código para os slides

Nove cards 16:9 (1920×1080) com os trechos mais representativos do código, prontos para colar em slide ou handout — em [`docs/img/codigo`](docs/img/codigo):

| Arquivo | Trecho | Por que está no deck |
| --- | --- | --- |
| `01-loop-agentico.png` | `js/ai.js` · `chat()` | loop de tool calling com streaming e `thought_signature` |
| `02-ia-local-intencoes.png` | `js/coach.js` · `detect()` | IA local determinística, 18 intenções |
| `03-recorde-e1rm.png` | `js/store.js` · `exercisePR()` | recorde por e1RM (Epley) |
| `04-sobrecarga-progressiva.png` | `js/store.js` · `applyProgression()` | +2,5 kg automático após série completa |
| `05-score-do-dia.png` | `js/store.js` · `dailyScore()` | gamificação que alimenta a liga |
| `06-gerador-de-ficha.png` | `js/store.js` · `generatePlan()` | split por dias, filtro de equipamento e nível |
| `07-duas-versoes-demo.png` | `js/demo.js` | vitrine da plateia sem persistência |
| `08-testes-automatizados.png` | `js/tests.js` | micro framework `describe/it/eq` |
| `09-graficos-canvas.png` | `js/charts.js` | canvas puro com escala por `devicePixelRatio` |

O deck também sai em PDF com todas as páginas: [`HeraFit-apresentacao.pdf`](HeraFit-apresentacao.pdf) (31 páginas, 1280×720 — 26 de conteúdo + 5 de backup) — gerado com **P** no deck aberto no navegador ou, sem interface, pelo Edge headless:

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu `
  --no-pdf-header-footer --virtual-time-budget=15000 `
  --print-to-pdf="HeraFit-apresentacao.pdf" "file:///$PWD/apresentacao.html"
```

---

## Marca

O HeraFit tem identidade visual própria, versionada em [`assets/brand`](assets/brand):

| Marca e assinatura | Capa de compartilhamento |
| --- | --- |
| ![Marca HeraFit](assets/brand/herafit-logo.png) | ![Capa HeraFit](assets/brand/og-cover.jpg) |

| Arquivo | Uso |
| --- | --- |
| `herafit-logo.png` | Marca completa **HERA FIT** (wordmark lime + branco), usada na capa dos slides, no README e no encerramento da defesa. |
| `herafit-mark.svg` | Símbolo da marca — a letra **H** do wordmark sobre um tile escuro — na navegação, no onboarding, nos cabeçalhos de destaque e nos ícones do PWA. |
| `nutricao-hero.jpg` | Imagem de apoio da tela de Dietas (foto real + tratamento gráfico). |
| `og-cover.jpg` | Capa 1200×630 para compartilhamento e documentação. |

As telas também têm **cor própria**: cada módulo (Dietas, Esportes, Progresso, Liga, Biblioteca, Coach) recebe um tom de destaque no rótulo, nos ícones de seção e em um brilho suave no topo — mantendo o lime como cor de ação.

---

## Funcionalidades

### Coach IA

A tela abre com um **painel de contexto** de quatro cartões (treinos da semana, calorias restantes, água do dia e posição na liga), cada um com um mini-gráfico dos últimos 7 dias ou um anel de progresso. Abaixo, a conversa ocupa a largura toda e a entrada de texto fica fixa no rodapé.

O assistente tem **dois modos**, com a mesma interface:

**Modo local (padrão, offline)**
- **18 intenções reconhecidas** (mais o fallback): treino, carga, execução, substituição, plano, dieta, água, esportes, liga, quadras, motivação…, com detecção por palavras-chave ponderadas.
- **Ações diretas** na resposta: iniciar treino, abrir dietas, reservar quadra, ver progresso.
- **100% local**: nenhum texto ou dado sai do dispositivo — determinístico e testável.

**IA avançada (LLM, opcional)**
- Responde **qualquer pergunta** sobre treino, dieta, esporte e recuperação, com streaming palavra por palavra.
- Usa a **chave do próprio usuário** (Gemini, Groq, OpenRouter, OpenAI ou qualquer endpoint compatível, inclusive Ollama/LM Studio) — **sem servidor intermediário**, com a chave salva apenas no `localStorage`.
- **Contexto real**: envia um resumo do perfil, metas, treino e dieta do dia, e tem **4 ferramentas** para consultar dados, buscar exercícios, calcular macros e montar treinos.
- **Resiliência**: erro de chave, limite de uso ou falta de rede mostram uma mensagem clara com *tentar de novo* ou *responder no modo local*.
- Em ambos os modos: **cartões de partida** (pergunta pronta em um toque, com uma linha explicando o que ela responde), sugestões clicáveis e histórico persistido (últimas 60 mensagens).

Acesso pelo menu lateral, pela barra inferior (mobile) ou pelo **botão flutuante** presente em todas as telas.

#### Como conectar a IA avançada

1. Abra **Coach IA** e toque na aba **IA avançada**.
2. Escolha o provedor, confira o modelo e cole a sua chave (o link “onde pegar” abre a página de criação da chave).
3. **Testar conexão** faz uma chamada mínima e avisa se a chave, o modelo ou a rede estão com problema.
4. **Salvar e ativar** guarda a configuração no `localStorage` (`herafit.ai.v1`) e liga o modo avançado.

| Provedor | Modelo sugerido | Observação |
| --- | --- | --- |
| Google Gemini | `gemini-3-flash-preview` | Plano gratuito generoso; endpoint compatível com OpenAI |
| Groq | `llama-3.3-70b-versatile` | Muito rápido, com limite por minuto |
| OpenRouter | `meta-llama/llama-3.3-70b-instruct:free` | Vários modelos, inclusive gratuitos |
| OpenAI | `gpt-4o-mini` | Pago por uso (centavos por conversa) |
| Outro (compatível) | — | Ollama, LM Studio, vLLM… basta informar a URL base |

> Os nomes dos modelos mudam com frequência. O campo **Modelo** aceita qualquer id do provedor e mostra uma lista de sugestões — se aparecer `404`, escolha outro nome. No Gemini, chaves novas começam com `AQ.` (as antigas com `AIza`); as duas formas funcionam.

**Por dentro:** a cada pergunta o app monta um *system prompt* com um retrato dos seus dados (perfil, metas, hoje, treino do dia, últimos treinos, recordes, liga, esportes), abre um stream `POST /chat/completions` (`stream: true`) e vai pintando os pedaços da resposta. Se o modelo pedir uma ferramenta (`consultar_dados`, `buscar_exercicio`, `calcular_alimento`, `montar_treino`), o app executa localmente e devolve o JSON — até 3 rodadas por pergunta. Modelos Gemini 3 assinam cada chamada de ferramenta com um `thought_signature`; o app devolve essa assinatura intacta na rodada seguinte, senão a API recusa a continuação.

**Cuidados:** a chave fica só no seu navegador; não vá para o repositório. Para demonstrações, use uma chave separada e revogue depois. O endpoint do Gemini aceita chamadas abertas até de `file://` (testado); se outro provedor recusar por CORS, rode `serve.cmd` e use `http://localhost:5500`. Nenhum dado é enviado enquanto você não ativar o modo avançado.


### Treinos

- **Fichas por dia da semana**, com carga, séries e repetições por exercício.
- **Gerador de plano** que monta a divisão a partir de dias disponíveis, objetivo, nível e equipamento (academia, casa ou só peso corporal).
- **Sessão de treino** com cronômetro, marcação de séries, descanso entre séries, "última vez" por exercício e progresso persistente (sair e voltar não perde a sessão).
- **Resumo pós-treino** com duração, séries, volume e recordes.
- **Sobrecarga progressiva** em um toque: `+2,5 kg` nos exercícios em que todas as séries foram concluídas.
- **Recordes pessoais** calculados por 1RM estimado (fórmula de Epley).
- **Biblioteca com 58 exercícios** em 11 grupos musculares, cada um com **foto real do movimento** (acervo próprio em `assets/ex/`, recortado no enquadramento certo), passos de execução, dica técnica, nível e equipamento.

### Dietas

- **Metas automáticas** por Mifflin-St Jeor + fator de atividade + objetivo (emagrecer, manter, ganhar massa).
- **Diário alimentar** com 77 alimentos, cada um com **foto real**, busca, filtros por categoria, favoritos e recentes.
- **Adicionar alimento** com botão dedicado em cada refeição, área de toque ampliada no fim da lista e um seletor com cabeçalho da marca, ordenação compacta e favoritos.
- **Porção ajustável** com recálculo instantâneo de calorias e macros e impacto na meta do dia.
- **Alimentos personalizados**, cópia do dia anterior, limpeza do dia e controle de água por copos.
- **Gasto de esporte** somado ao balanço calórico do dia.

### Esportes e quadras

- **8 modalidades** com registro rico: data, local, duração (com cronômetro), intensidade, distância, parceiros, RPE e observações.
- **Cálculo de gasto calórico** por modalidade, peso corporal, tempo e intensidade.
- **4 quadras** com foto, piso, cobertura, capacidade, preços e comodidades.
- **Reserva de horário** com verificação de conflito e duração de 1 a 3 horas.
- **Ritmo da semana** em gráfico de barras.

### Liga (competições)

- Competições por **treinos, volume, minutos de esporte ou litros de água**.
- **Ranking ao vivo** com rivais simulados, posição do usuário e progresso da meta.
- Criação de ligas próprias, entrada/saída e exclusão.
- Pontuação Hera e **6 conquistas** por consistência, volume, hidratação e esporte.

### Progresso

- Quatro abas: **Resumo, Corpo, Treinos e Nutrição**.
- Gráficos em canvas (sem bibliotecas): peso, volume semanal, frequência, calorias e água.
- Registro de peso, **medidas corporais** (peito, cintura, quadril, braço, coxa) e fotos.
- **Score diário (0–100)** combinando treino, calorias, proteína, água e esporte.
- **Exportação CSV** de treinos, refeições, peso, água e esportes.

### Plataforma

- **Onboarding** em 3 passos com geração opcional de plano no primeiro acesso.
- **PWA instalável** com service worker e funcionamento offline.
- **Backup e restauração** em JSON, além de dados de demonstração para apresentações.
- **Acessibilidade**: link de salto, foco visível, armadilha de foco em modais, `aria-current`, `aria-live`, respeito a `prefers-reduced-motion`.
- **Responsivo** de 320 px a telas grandes (navegação lateral no desktop, barra inferior no mobile).

---

## Como executar

### Opção 1 — abrir direto (mais simples)

Abra `index.html` no navegador. O app foi escrito com scripts clássicos justamente para funcionar em `file://`, sem build e sem servidor.

> Em `file://` tudo funciona, **exceto** a instalação como PWA (service workers exigem `http://` ou `https://`).

### Opção 2 — servidor local (recomendado para a banca)

Windows (PowerShell):

```powershell
.\serve.cmd
```

Ou:

```powershell
powershell -ExecutionPolicy Bypass -File .\serve.ps1 -Port 5500
```

Depois acesse <http://localhost:5500/>. O menu **Perfil → Instalar app (PWA)** habilita a instalação e o modo offline.

Requisitos: apenas um navegador moderno. Não há `npm install`, bundler ou etapa de compilação.

### Opção 3 — servidor da rede, com a plateia participando

Para o dia da defesa, existe um modo pensado para a banca e a plateia testarem no próprio celular:

```powershell
.\rede.cmd
```

O script descobre o IP da máquina, sobe o servidor em todas as interfaces e mostra os endereços:

```
Plateia (QR):   http://192.168.x.x:5500/plateia.html
Apresentação:   http://192.168.x.x:5500/apresentacao.html
Admin (voce):   http://192.168.x.x:5500/index.html
```

No deck, aperte **Q** para abrir o QR code em tela cheia — o código é gerado na hora com o endereço usado para abrir o deck, então não existe QR "chumbado" com IP errado. Se o celular não carregar, libere o PowerShell na rede privada no aviso do Windows Firewall (ou rode o `rede.cmd` como administrador).

#### Modo plateia (`?demo=1`)

Abrir o app com `?demo=1` liga uma vitrine:

- **nada é salvo** — as escritas no armazenamento do app são ignoradas, então o dado de quem abriu nunca muda e recarregar volta ao início;
- a tela já abre com **dados de exemplo** (treinos, dieta, liga, esportes, peso);
- a **IA avançada fica indisponível** no modo demo "cru" (`index.html?demo=1`): ela exige a chave de quem apresenta. Para a plateia usar a IA, sirva o [`plateia.html`](plateia.html), que abre no modo demonstração e aceita a chave de [`js/ai-publica.js`](js/ai-publica.js) (vazia por padrão — cada um cola a sua no navegador);
- aparece um selo *Modo demonstração* no canto e o perfil vira "Visitante".

Tudo isso vive em [`js/demo.js`](js/demo.js).

### Opção 4 — link público no GitHub Pages

**Site publicado:** <https://kaka198977.github.io/herafit/> · **Plateia (QR):** <https://kaka198977.github.io/herafit/plateia.html> · **Apresentação:** <https://kaka198977.github.io/herafit/apresentacao.html>

Se a plateia precisa entrar **sem estar na mesma rede** (ou você não vai estar com o seu PC no dia), publique o site no GitHub Pages. O HeraFit é 100% estático e usa rotas em `#` (hash), então roda em qualquer subpasta sem configuração: não existe `/index.html` absoluto em lugar nenhum, o service worker é registrado de forma relativa e o `manifest.webmanifest` usa `start_url`/`scope` relativos.

Primeira vez (só precisa do Git instalado — `winget install --id Git.Git -e`):

1. crie um repositório **público** em <https://github.com/new> (ex.: `herafit`);
2. rode, na pasta do projeto, apontando para o repositório criado:

```powershell
.\publicar.cmd -Repo https://github.com/SEU-USUARIO/herafit.git
```

3. no GitHub, ative o Pages uma única vez: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.

Depois disso, toda atualização é só rodar `.\publicar.cmd` de novo (o script regenera o `plateia.html` antes de commitar).

O script cuida do resto por você: cria o repositório local (branch `main`), faz o commit, configura o `origin` e envia. Se o Git não estiver instalado, ele avisa; esta máquina já tem um **Git portátil** em `%LOCALAPPDATA%\Programs\PortableGit` (é o primeiro caminho que o script procura — não precisa de administrador e pode ser apagado a qualquer momento). No primeiro `push` o Git Credential Manager abre o navegador para você autorizar a conta do GitHub — não é preciso colar token em lugar nenhum.

Os endereços ficam:

| O que | Link |
| --- | --- |
| App completo (admin) | `https://SEU-USUARIO.github.io/herafit/` |
| **Plateia (QR)** | `https://SEU-USUARIO.github.io/herafit/plateia.html` |
| Apresentação | `https://SEU-USUARIO.github.io/herafit/apresentacao.html` |

O QR do deck é gerado na hora a partir do endereço do próprio deck, então ele passa a apontar sozinho para o link público — **nenhum QR precisa ser trocado**.

Detalhes que fazem o Pages funcionar aqui:

- [`.nojekyll`](.nojekyll) desliga o processamento do Jekyll (não há nada a compilar);
- [`404.html`](404.html) devolve o visitante para a raiz do site em qualquer link errado;
- [`.gitignore`](.gitignore) deixa o PDF e os `.zip` fora do repositório (o site publicado não precisa deles).

> ⚠️ Repositório público = **tudo o que está em `js/ai-publica.js` fica público**. Por isso o arquivo sobe **com `key: ""`**: o GitHub tem *push protection* e recusa o envio de chaves reais (a chave que estava ali é uma credencial do Google ligada a conta de serviço — publicá-la daria acesso aos recursos da conta). Para a IA avançada funcionar no site publicado, cole a chave no próprio navegador (*Coach IA → IA avançada*): ela fica só no `localStorage` daquele aparelho.

### Duas versões: admin e plateia

| Arquivo | Quem usa | O que muda |
| --- | --- | --- |
| [`index.html`](index.html) | **vocês (admin)** | versão completa: cria treinos, edita perfil, exporta backup, configura a **sua** chave de IA em *Coach IA → IA avançada* |
| [`plateia.html`](plateia.html) | **a plateia (QR)** | abre no modo demonstração, sem salvar nada, com **Coach IA no modo local** (18 intenções, offline); a IA avançada pode receber uma chave de [`js/ai-publica.js`](js/ai-publica.js), quando você quiser |

O `plateia.html` é gerado a partir do `index.html` para não divergirem. Depois de mexer no shell, rode:

```powershell
.\atualizar-plateia.cmd
```

#### Chave da versão da plateia

O arquivo [`js/ai-publica.js`](js/ai-publica.js) sobe **vazio** (`key: ""`) — de propósito: o repositório é público e o GitHub bloqueia o push de chaves reais. O formato é:

```js
window.HERAFIT_AI = {
  provider: "gemini",
  model: "gemini-3-flash-preview",
  key: "",
};
```

Sem chave, o `plateia.html` funciona no **modo local** e mostra o cartão *"Conecte uma IA avançada"*, onde a pessoa cola a chave (fica só no `localStorage` daquele navegador). Se você quiser a IA avançada já ligada para todo mundo, há duas saídas:

- **Por aparelho:** cada um cola a chave uma vez (não fica em repositório nenhum);
- **Embutida:** preencher `key` aqui e usar um deploy que não passe pelo GitHub (o `herafit-site.zip` no Netlify Drop, por exemplo). Aí a chave fica pública — use uma de teste, com limite de uso, e revogue depois da defesa. Para voltar ao estado seguro, deixe `key: ""` de novo.

> ⚠️ **Chave com poder de conta de serviço nunca deve ir para um repositório público.** Foi o que o GitHub barrou: a chave anterior era uma credencial GCP ligada a uma conta de serviço. Se ela circulou, revogue-a no console do provedor.

#### Levar para outro computador

```powershell
.\empacotar.cmd
```

Gera `herafit-site.zip` (≈20 MB). O pacote leva o site, o deck, o PDF e **as imagens que o deck usa** (`docs/img`, sem a pasta `docs/img/codigo`, que é material extra) — assim a apresentação abre completa no outro PC. Os `.md` de `docs/` ficam de fora. Duas formas de usar:

- **Pendrive:** extraia no PC do local e rode `rede.cmd`;
- **Hospedagem:** extraia e arraste a pasta para <https://app.netlify.com/drop> — sai um link público na hora, sem cadastro, e o QR passa a funcionar fora da rede local.

> A compactação é feita por [`empacotar.ps1`](empacotar.ps1), que grava os caminhos com `/` no ZIP (o `Compress-Archive` do PowerShell 5 usa `\`, o que quebra a extração em ferramentas de deploy como a Netlify).

---

## Testes automatizados

Abra [`tests.html`](tests.html) no navegador (ou <http://localhost:5500/tests.html> com o servidor local).

- **113 testes** em 13 grupos, executados em menos de 150 ms.
- Rodam em uma chave de armazenamento isolada (`herafit.tests.v1`), sem tocar nos dados reais.
- Cobrem cálculos metabólicos, metas, dieta, sessão de treino, progressão, gerador de plano, progresso, ligas, esportes, quadras, Coach IA (local e LLM), fotos, CSV, backup e migrações.

![Testes](docs/img/18-testes.png)

Detalhes da estratégia em [`docs/PLANO-DE-TESTES.md`](docs/PLANO-DE-TESTES.md).

---

## Estrutura do projeto

```text
arena-livre/
├── index.html                  # shell do app (rotas via hash)
├── apresentacao.html           # slides da defesa (rota/apresentação)
├── falas.html                  # material individual das 6 pessoas (imprimível)
├── tests.html                  # runner dos testes
├── manifest.webmanifest        # metadados PWA
├── sw.js                       # service worker (offline)
├── serve.ps1 / serve.cmd       # servidor estático local
├── serve-rede.ps1 / rede.cmd   # servidor para a rede + modo plateia
├── empacotar.ps1 / empacotar.cmd  # gera herafit-site.zip (site + deck + PDF + imagens do deck)
├── assets/
│   ├── brand/                  # marca (wordmark), símbolo, hero de nutrição e capa OG
│   ├── img/                    # 31 fotos reais (Pexels / Wikimedia)
│   ├── ex/                     # 58 fotos de exercícios (720x480)
│   ├── food/                   # 77 fotos de alimentos (360x360) + credits.json
│   └── icons/                  # ícones PWA 180/192/512
├── js/
│   ├── data.js                 # base local: exercícios, alimentos, esportes, quadras
│   ├── store.js                # estado, regras de negócio e persistência
│   ├── demo.js                 # modo plateia (?demo=1): vitrine sem persistência
│   ├── qrcode.js               # gerador de QR usado pelo deck (MIT, Kazuhiko Arase)
│   ├── app.js                  # roteador, navegação, modais, PWA, utilitários
│   ├── charts.js               # gráficos em canvas
│   ├── exphotos.js             # mapa exercício -> foto + créditos
│   ├── foodphotos.js           # mapa alimento -> foto
│   ├── coach.js                # motor do Coach IA local (intenções + respostas)
│   ├── ai.js                   # IA avançada: provedores, contexto, ferramentas e streaming
│   ├── tests.js                # suíte de testes
│   └── views/                  # uma tela por arquivo (inclui coach.js)
├── styles/
│   ├── main.css                # design system e telas
│   └── tests.css               # estilos do runner de testes
└── docs/                       # documentação do TCC
```

---

## Decisões de engenharia

| Decisão | Motivo |
| --- | --- |
| **Zero dependências / sem build** | O artefato precisa ser avaliável em qualquer máquina da banca, sem instalação. Scripts clássicos também permitem abrir via `file://`. |
| **Estado centralizado (`Store`)** | Uma única fonte de verdade com funções puras de cálculo e persistência explícita, fácil de testar isoladamente. |
| **Separação `data` / `store` / `views`** | Conteúdo (exercícios, alimentos) muda com frequência e não deveria se misturar a regras de negócio nem a HTML. |
| **`localStorage` com versionamento e migração** | Privacidade por padrão e simplicidade de deploy; migrações garantem que dados antigos continuem válidos. |
| **Gráficos em canvas puro** | Evita 100 kB de biblioteca para cinco gráficos simples e mantém o projeto auditável. |
| **Coach IA local (regras + dados)** | Preserva a privacidade e o funcionamento offline: nenhum dado do usuário é enviado a serviços de IA. As respostas são determinísticas e testáveis. |
| **Service worker com estratégias distintas** | Código/CSS em *network-first* (atualizações chegam), imagens em *cache-first* com revalidação (abertura rápida e offline). |
| **Fotos reais em vez de emojis** | Identidade visual mais próxima de um produto comercial e melhor avaliação estética. |

Mais detalhes em [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md).

---

## Privacidade e dados

- Nenhum dado sai do navegador: não há backend, analytics ou chamadas de rede em tempo de execução.
- Chave de armazenamento: `herafit.state.v1` (dados da versão anterior em `arenafit.state.v1` são migrados automaticamente).
- **Perfil → Exportar backup** gera um JSON completo; **Importar backup** restaura.
- **Exportar CSV** gera arquivos com separador `;` e BOM UTF-8, prontos para Excel pt-BR.
- **Apagar tudo** remove o estado local e reabre o onboarding.

---

## Limitações e trabalhos futuros

**Limitações atuais (declaradas para a banca):**

- O **Coach IA** tem dois modos: o **local**, baseado em regras (18 intenções, offline, determinístico), e o **modo avançado**, que usa um LLM via API com a **chave do próprio usuário** — sem backend e sem custo embutido. No modo avançado, um resumo dos dados é enviado ao provedor escolhido; no modo local, nada sai do dispositivo.
- Os adversários das ligas são **simulados** por um modelo determinístico — não há multiplayer real. O objetivo é demonstrar a mecânica de ranking.
- Persistência **local apenas**: não há sincronização entre dispositivos nem autenticação.
- O gasto calórico de esportes e as metas nutricionais são **estimativas**, não prescrição médica.
- Fotos são ilustrativas por grupo muscular; na biblioteca, cada exercício usa uma **foto real de execução** e cada alimento do diário tem **foto própria** (sem vídeo).
- Testes cobrem o núcleo de regras (`Store` e `Coach`); a camada visual é validada por roteiro manual.

**Evoluções naturais:**

- Backend (Node/Postgres) + autenticação para sincronizar e permitir ligas reais entre usuários.
- Modelo **local no dispositivo** (WebGPU/WebLLM) para ter respostas abertas também sem rede e sem chave.
- Integração com wearables (Google Fit / Apple Health).
- Vídeos demonstrativos dos exercícios e periodização automática.
- Testes E2E (Playwright) com a mesma suíte de cenários manuais.
- Internacionalização (pt-BR / en-US) e tema claro.

---

## Apresentação e defesa

Os slides da banca ficam em um arquivo separado do app: [`apresentacao.html`](apresentacao.html).

- **24 slides** + **5 slides de backup**, com roteiro de fala e tempo sugerido em cada um.
- Navegação por teclado (`←` `→` `espaço`), `N` abre o **roteiro**, `G` o **sumário**, `F` **tela cheia**, `P` **exporta em PDF** e `T` alterna para a **versão enxuta** (só o núcleo: 22 slides, para editais que limitam a quantidade).
- Cronômetro embutido para ensaiar dentro do tempo.
- Imprime uma página por slide em 16:9, já com o tema escuro.

O material de apoio — rubrica da banca, versões da ABNT, **20 perguntas prováveis com resposta pronta**, checklist de ensaio e erros que derrubam nota — está em [`docs/GUIA-DA-DEFESA.md`](docs/GUIA-DA-DEFESA.md), e o passo a passo da demonstração ao vivo em [`docs/ROTEIRO-APRESENTACAO.md`](docs/ROTEIRO-APRESENTACAO.md).

---

## Documentação

| Documento | Conteúdo |
| --- | --- |
| [`docs/ARQUITETURA.md`](docs/ARQUITETURA.md) | Visão de camadas, fluxo de dados, roteamento, PWA e decisões técnicas. |
| [`docs/MODELO-DE-DADOS.md`](docs/MODELO-DE-DADOS.md) | Estrutura do estado, fórmulas, pontuação, CSV e migrações. |
| [`docs/REQUISITOS.md`](docs/REQUISITOS.md) | Requisitos funcionais e não funcionais, histórias de usuário e rastreabilidade. |
| [`docs/PLANO-DE-TESTES.md`](docs/PLANO-DE-TESTES.md) | Casos automatizados, roteiro manual e matriz de navegadores. |
| [`docs/ROTEIRO-APRESENTACAO.md`](docs/ROTEIRO-APRESENTACAO.md) | Roteiro de demonstração para a defesa, com tempo e pontos de fala. |
| [`docs/DIVISAO-DA-FALA.md`](docs/DIVISAO-DA-FALA.md) | **Divisão da fala entre as 6 pessoas**: quem apresenta o quê, ordem das trocas e quem responde cada pergunta da banca. |
| [`docs/falas/`](docs/falas) | Um arquivo por pessoa, com roteiro palavra por palavra, o que estudar e as perguntas que ela responde. A versão para ler no celular/imprimir é [`falas.html`](falas.html). |
| [`docs/GUIA-DA-DEFESA.md`](docs/GUIA-DA-DEFESA.md) | Rubrica da banca, ABNT, 20 perguntas com resposta pronta, ensaio e checklist. |
| [`docs/REFERENCIAS.md`](docs/REFERENCIAS.md) | Fórmulas, fontes das imagens e licenças. |

---

## Referências

- Mifflin, M. D. et al. *A new predictive equation for resting energy expenditure in healthy individuals*. Am J Clin Nutr, 1990.
- Epley, B. *Poundage Chart*. Boyd Epley Workout, 1985 (estimativa de 1RM).
- W3C. *Web Content Accessibility Guidelines (WCAG) 2.1*.
- Google. *Progressive Web Apps* — manifest, service worker e instalabilidade.
- Imagens: Pexels (licença Pexels) e Wikimedia Commons (CC BY-SA). Ver [`docs/REFERENCIAS.md`](docs/REFERENCIAS.md).

---

Projeto acadêmico desenvolvido para o Trabalho de Conclusão de Curso.

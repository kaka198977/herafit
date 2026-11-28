# Guia da defesa — HeraFit

**Equipe:** Ana Vitória Maria da Costa · Cauã Roberto Maciel · Gabriel Kaique Correia da Luz · Isadora Barbosa · Isadora Rodrigues de Lima · Thomas Francisco Spitzner

Tudo o que a banca costuma cobrar, com a resposta já preparada para **este** projeto.
Use junto com:

| Arquivo | Para quê |
| --- | --- |
| [`apresentacao.html`](../apresentacao.html) | Os slides. Abra no navegador: `←` `→` navegam, `N` abre o roteiro de fala, `G` o sumário, `T` a versão de 20 slides, `F` tela cheia, `P` imprime/exporta PDF. |
| [`ROTEIRO-APRESENTACAO.md`](ROTEIRO-APRESENTACAO.md) | Roteiro da demonstração ao vivo, clique a clique. |
| Este guia | Rubrica, respostas, ABNT, ensaio e checklist. |

> **Regra de ouro:** a nota oral é decidida por **domínio do tema + clareza + respostas à banca**. Em várias instituições, só a arguição vale 30–40% da nota da apresentação. Ensaie as respostas, não só os slides.

---

## 1. Quanto tempo, quantos slides

Não existe regra nacional: cada regulamento define. Os limites mais comuns em TCC de TI:

| Instituição (exemplo) | Exposição | Arguição | Limite de slides |
| --- | --- | --- | --- |
| IFF | 10–20 min | — | — |
| FATEC | 20–30 min | — | — |
| IFPB | 20–35 min | — | **≤ 20** |
| UDESC | até 40 min (com demo) | até 30 min | — |

**Confirme o regulamento do seu campus antes de ensaiar.** O deck já vem preparado para os dois cenários:

- **Versão completa:** 26 slides + 5 de backup (≈ 17 min de fala).
- **Versão enxuta** (tecla `T`): 22 slides, ~14 min — esconde os marcados como opcionais e todos os de backup, para editais que limitam a quantidade. O rótulo do botão mostra a contagem atual.

Distribuição de tempo usada no deck (versão completa):

| Bloco | Slides | Tempo |
| --- | --- | --- |
| Abertura (capa, roteiro, problema, relacionados, objetivos) | 1–5 | 3:30 |
| Fundamentação e método | 6–7 | 1:40 |
| Requisitos, arquitetura e dados | 8–10 | 2:10 |
| Demonstração (5 telas + Coach) | 11–16 | 4:35 |
| Código, qualidade e resultados | 17–21 | 3:25 |
| Fechamento (limitações, futuros, conclusão, referências, encerramento) | 22–26 | 1:40 |

Se o tempo for de 20–25 min, o caminho natural é **aumentar a demonstração ao vivo** (é o que a banca mais valoriza em TCC de software), não acrescentar slides.

> **Grupo de 6 pessoas:** a divisão da fala (quem apresenta cada slide, a ordem das trocas e quem responde cada pergunta da banca) está em [`DIVISAO-DA-FALA.md`](DIVISAO-DA-FALA.md). Cada pessoa tem o seu material de estudo em [`falas/`](falas) — e a versão para ler no celular ou imprimir é [`falas.html`](../falas.html).

---

## 2. O que a banca avalia (e onde está coberto)

Rubricas observadas em manuais de TCC de TI (FATEC, PUCRS, IFPB, UDESC). Os pesos variam, mas os critérios convergem:

| Critério | Peso típico | Onde está coberto |
| --- | --- | --- |
| **Domínio do tema** | alto (3,0/10 na FATEC) | Você construiu tudo: saiba justificar cada regra (seções 4 e 6 deste guia) |
| **Clareza e objetividade** | alto (3,0/10 na PUCRS) | Um slide = uma ideia; falas curtas no `N` |
| **Respostas à banca** | **4,0/10 (PUCRS) · 10/30 (IFPB)** | Seção 5: 20 perguntas com resposta pronta |
| Sequência lógica | 2,0 (FATEC) | Estrutura problema → método → solução → resultados |
| Metodologia | 2,0 (PUCRS, escrito) | Slide 7 (DSR) + seção 3 |
| Resultados | 1,0 (PUCRS oral) | Slides 17 e 19 com números verificáveis |
| Interface / usabilidade | 2,0 (FATEC, software) | Demonstração ao vivo |
| Documentação | 2,0 (FATEC) | 6 documentos técnicos + 23 capturas |
| Postura, tempo, recursos | 1,0 cada (FATEC) | Checklist da seção 8 |

**Coerência** é critério explícito no IFPB: a apresentação tem que espelhar o texto do TCC. Se o texto diz “36 requisitos”, o slide tem que dizer 36.

---

## 3. Metodologia em uma respetosa

> “Pesquisa **aplicada**, abordagem **qualitativa**, objetivo **exploratório e descritivo**, procedimento de **pesquisa-ação** conduzido em ciclos de **Design Science Research** (Hevner et al., 2004): problema → objetivos → design → demonstração → avaliação → comunicação. Foram três ciclos; cada um terminou com o app funcional e a suíte de testes verde.”

Por que DSR e não Scrum: DSR é o framework de **pesquisa** (produz conhecimento a partir de um artefato); Scrum seria o método de **gestão** do trabalho. Se a banca perguntar, diga que a organização interna foi incremental/iterativa.

---

## 4. ABNT — versões vigentes e o que a banca confere

| Norma | Assunto | Versão vigente |
| --- | --- | --- |
| NBR 14724 | Apresentação de trabalhos acadêmicos (estrutura, margens, fonte) | **2024** |
| NBR 6023 | Referências | **2025** |
| NBR 10520 | Citações (autor-data, página em citação direta) | **2023** |
| NBR 6027 | Sumário | 2012 |
| NBR 6024 | Numeração progressiva das seções | 2012 |
| NBR 6028 | Resumo (150–500 palavras, parágrafo único, sem citações) | 2021 |

Checagens que a banca costuma fazer no texto:

- [ ] Capa, folha de rosto, folha de aprovação, resumo, abstract, sumário — na ordem da NBR 14724.
- [ ] Margens 3 cm (esquerda/superior) e 2 cm (direita/inferior); fonte 12; espaçamento 1,5.
- [ ] Citação direta com página; citação longa (> 3 linhas) em bloco recuado.
- [ ] Paginação contada a partir da folha de rosto, numerada só na parte textual.
- [ ] Toda figura/tabela com **título em cima** e **fonte embaixo**.
- [ ] Referências em ordem alfabética e **todas citadas no texto** (e vice-versa).

> Alguns manuais de campus ainda citam 14724:2011 e 6023:2018. **Siga o que o seu regulamento exigir** — se ele não fixar versão, use a vigente.

---

## 5. Perguntas da banca — com resposta pronta

Respostas curtas (30–45 s), sempre com um número do projeto.

### Sobre escopo e decisões

**1. Por que não usou React/Vue?**
“O artefato precisa rodar sem instalação — abrir o arquivo e funcionar. Scripts clássicos permitem `file://` e dispensam build. A separação em camadas (`data` → `store` → `views`) entrega a manutenibilidade que o framework daria. O custo é re-renderizar à mão, o que está documentado.”

**2. Por que não tem banco de dados?**
“O escopo é monousuário e local: os dados vivem em `localStorage` com chave versionada e migração. Para multiusuário seria necessário API, autenticação e modelagem relacional — está nos trabalhos futuros e o modelo de dados já está documentado em `MODELO-DE-DADOS.md`.”

**3. O que acontece se o usuário limpar o navegador?**
“Perde o histórico local. É a limitação declarada da arquitetura sem servidor. A mitigação implementada é exportação/importação de backup em JSON e exportação em CSV.”

**4. E se o `localStorage` encher?**
“A escrita falha de forma controlada — a operação não é confirmada e o usuário recebe aviso. O volume é pequeno (estado textual, sem binários), então o limite de ~5 MB fica distante.”

**5. Por que existem dois modos de IA?**
“Porque são requisitos diferentes. O modo **local** é o padrão: 18 intenções, determinístico, offline, custo zero e testável — resolve o dia a dia (treino de hoje, carga, macros, liga). O modo **avançado** usa um LLM real para perguntas abertas, com a chave do próprio usuário; recebe um resumo do histórico e pode chamar quatro ferramentas para consultar dados, exercícios, alimentos e montar treino. Se o LLM falhar, o app volta ao local com um clique.”

**6. Onde fica a chave da IA? Isso é seguro?**
“Fica só no `localStorage` do navegador, mascarada na interface e apagável em ‘Desconectar’. Não há backend, então não existe servidor nosso para vazar; a chave vai apenas no cabeçalho `Authorization` da chamada ao provedor que o usuário escolheu. No modo admin — o padrão do produto — não existe credencial no código. A única exceção é a chave da versão da plateia, em `js/ai-publica.js`: ela é pública por construção, então uso uma chave de teste com cota baixa e revogo depois da defesa. É o padrão *bring your own key*: o usuário controla o custo e o acesso.”
*Se perguntarem “e quando o provedor muda o nome do modelo?”:* “O campo de modelo sugere ids válidos por provedor e, se a API responder `404`, a mensagem diz quais modelos tentar. No Gemini funcionam tanto as chaves novas (`AQ.…`) quanto as antigas (`AIza…`).”

**7. A plateia pode testar sem mexer nos seus dados?**
“Sim: existem duas entradas no mesmo código. A `index.html` é a nossa, completa — cria treino, edita perfil, configura a chave. A `plateia.html` é a que o QR abre: roda no modo demonstração, com dados fictícios e **sem persistência** (as escritas no armazenamento são descartadas), então o que cada pessoa faz não sai do aparelho dela e recarregar volta ao estado inicial. A IA avançada fica liberada, mas com a **chave fornecida pela organização** em um arquivo de configuração: a pessoa usa o assistente, não vê a credencial e não consegue trocá-la — a tela mostra ‘chave da organização’ em vez do campo de API.”

*Se a banca perguntar “então a chave está exposta no site?”:* “Está, e isso é uma consequência direta de não ter backend — sem servidor, o navegador precisa da credencial para falar com o provedor. As mitigações são: chave de teste com cota baixa, uso só durante a defesa e revogação imediata depois. A solução definitiva é um proxy no servidor, que está nos trabalhos futuros; no modo admin, que é o padrão do produto, a chave continua sendo do próprio usuário e fica só no `localStorage` dele.”
*Se insistirem em “então não é IA de verdade?”:* “No modo avançado é um LLM de verdade, com streaming e *function calling*. No modo local é IA simbólica — regras de intenção —, escolhida para funcionar offline e não alucinar.”

### Sobre validação

**7. Como você validou?**
“Dois níveis: **automático**, com 100 casos em 12 grupos cobrindo o domínio (metabolismo, progressão, conflito de reserva, migração, ranking, intenções do Coach); e **manual**, com roteiro documentado de 18 passos e 23 capturas de tela. Também fiz varredura final: 11 rotas sem erro de console e zero imagens quebradas.”

**8. Não testou com usuários?**
“Não — é a principal ameaça à validade e está declarada. A validação foi técnica e de conformidade. Um estudo com usuários, com SUS e métricas de adesão em 8 semanas, é o próximo passo.”

**9. Como sabe que as fórmulas estão certas?**
“Cada uma tem teste com valor conhecido: Mifflin-St Jeor com casos masculino e feminino, Epley com carga × reps, escala de macros por grama e progressão de 2,5 kg. As contas abertas estão no slide de backup B2.”

**10. Qual a cobertura de testes?**
“Cobertura de **requisitos** é 100% — os 54 requisitos têm teste ou checklist. Cobertura de **linhas** não foi medida; não vou inventar número. A camada visual é validada por roteiro, não por teste automatizado.”

### Sobre engenharia

**11. Como garantiu segurança?**
“A superfície é pequena: não há servidor, autenticação nem banco. Todo texto dinâmico passa por escape de HTML (`esc()`) e não há script de terceiros carregado de CDN — a única biblioteca vendorizada é o gerador de QR code (MIT), usada só no deck. A chave da IA fica no `localStorage` do próprio usuário e nunca é enviada a outro destino além do provedor escolhido. A exceção é a chave da versão da plateia, que precisa estar no cliente porque não há backend — está isolada em um arquivo só (`js/ai-publica.js`), com cota baixa e revogação programada. Não há CSP formal — declarado como limitação.”

**12. E a LGPD?**
“Dado de saúde fica no dispositivo do titular. Ele exerce portabilidade (exportar JSON) e eliminação (limpar dados). No modo local não há compartilhamento nenhum; no modo IA, apenas um resumo vai ao provedor que o próprio titular configurou — e isso está avisado na tela antes de ativar.”

**13. Escalabilidade?**
“Não é o objetivo da versão atual. O gargalo seria o armazenamento local; para crescer, o caminho é API + Postgres, mantendo o domínio isolado — o que facilita, porque as regras não conhecem a camada de persistência.”

**14. Por que as fotos ficam no repositório e não em um CDN?**
“Offline e licenciamento: as 135 fotos de exercícios e alimentos são locais, com licença e crédito registrados. O custo é 4,2 MB no projeto.”

**15. Como o app funciona offline?**
“Service worker com 195 arquivos em cache: *network-first* para código e *cache-first* para imagens. Sem rede, todas as 11 telas abrem e continuam registrando.”

**16. Como o gerador de plano escolhe exercícios?**
“Filtra por grupo muscular, nível e equipamento, distribui até 6 exercícios por ficha e só relaxa o nível quando não há opção suficiente — mantendo o equipamento. Em casa, nunca prescreve barra ou máquina.”

### Sobre originalidade e contribuição

**17. O que o trabalho tem de original?**
“Não inventei tecnologia: a contribuição é a **integração** de quatro frentes em um modelo de dados único, um **assistente explicável** que usa esse histórico, e a **engenharia sem dependências** com acessibilidade e offline — com tudo testado e documentado.”

**18. Qual a diferença para o app da Smart Fit?**
“O app da academia cobre treino e, parcialmente, aula/agenda. Não integra diário nutricional, esporte com reserva de quadra e competição entre usuários no mesmo histórico. A comparação está no slide 4 e mede integração, não profundidade.”

**19. Se tivesse mais 6 meses, o que faria primeiro?**
“Backend com autenticação e sincronização — é o que destrava ligas reais e troca de aparelho. Depois, testes E2E e estudo com usuários.”

**20. O que você aprendeu?**
“Que separar o domínio da interface é o que permite testar de verdade, e que declarar limitações com honestidade é parte do trabalho — não é fragilidade.”

> Se a pergunta fugir do escopo: “isso não foi implementado; o caminho seria X porque Y”. **Nunca invente** número ou funcionalidade.

---

## 6. Demonstração ao vivo (o momento de maior risco)

**Ordem recomendada** (4 min): início → treinos → sessão (marcar 4 séries e **recarregar a página**) → finalizar treino → dietas (buscar “frango”, ajustar para 150 g) → esportes (reservar quadra e tentar o conflito) → Coach (“o que treino hoje?” e clicar em Iniciar treino).

**Antes de entrar:**

- [ ] `serve.cmd` rodando (`http://localhost:5500`) e a aba aberta — ou, fora do seu PC, o ZIP extraído e o `rede.cmd` rodando.
- [ ] Perfil → **Gerar dados de demonstração** (8 semanas de histórico).
- [ ] Coach aberto uma vez para inicializar.
- [ ] Zoom 100%, janela maximizada, notificações silenciadas, DevTools fechado.
- [ ] Aba de testes (`tests.html`) pronta em segundo plano.
- [ ] QR da plateia conferido (**Q** no deck) e testado no seu celular.

**Plano B:** se o servidor falhar, abra `index.html` direto — tudo funciona, menos instalar o PWA (service worker exige `http(s)`). Se a máquina da banca não abrir, tenha **um vídeo de 90 s** da demo no celular e o `herafit-site.zip` no pendrive.

**O que não fazer:** digitar em campo de busca vazio enquanto fala; abrir 3 telas em sequência sem explicar; mostrar código ao vivo sem motivo; deixar o app em estado de erro da tentativa anterior (reserve 10 s para resetar).

---

## 7. Erros que mais derrubam nota

| Erro | Como o HeraFit evita |
| --- | --- |
| Ler o slide | Slides têm palavras-chave; a fala está no `N` |
| Slide com parágrafos | Máximo 6 linhas; números grandes |
| Estourar o tempo | Cronômetro visível no topo; tempos por slide no roteiro |
| Não justificar decisões técnicas | Slide de backup B4 (decisão · alternativa · custo) |
| Print ilegível ou sem legenda | Capturas com legenda dizendo o que olhar |
| Falta de dados | Slides 17 e 19 com números verificáveis |
| Responder mal à banca | Seção 5 deste guia, ensaiada em voz alta |
| Não ensaiar | Três ensaios cronometrados (seção 9) |
| Slide que não bate com o texto | Números conferidos: 36 RF, 18 RNF, 113 testes, 11 telas |

---

## 8. Checklist

**Uma semana antes**

- [ ] Confirmar no regulamento: tempo, limite de slides, rubrica, presença de orientador.
- [ ] Fechar o texto do TCC e conferir ABNT (seção 4).
- [ ] Gerar o PDF dos slides (ver abaixo) e revisar número por número.
- [ ] Ensaiar 2× com cronômetro.

**Um dia antes**

- [ ] Slides em **PDF + PPT/HTML** no pendrive **e** na nuvem.
- [ ] Fontes/vídeos offline; backup do app (JSON) exportado.
- [ ] Rodar `empacotar.cmd` → `herafit-site.zip` no pendrive (você pode não estar no seu PC).
- [ ] Conferir que a **chave da plateia** está em `js/ai-publica.js` (já vem preenchida) e testar o `plateia.html` com uma pergunta real — de preferência uma **chave nova, de cota baixa**, revogada depois da defesa.
- [ ] Ensaiar a demonstração **no ZIP extraído**, não só na pasta de desenvolvimento.
- [ ] Ensaio geral gravado (celular) — assista e corte o que sobra.
- [ ] 5 slides de backup prontos (já estão no deck: B1 a B5).
- [ ] Roupa separada; água; chegar com 40 min de folga.

**Uma hora antes**

- [ ] Testar HDMI/USB-C, projetor, clique e som.
- [ ] Extrair o ZIP, rodar `rede.cmd`, abrir o deck pelo endereço de rede e apertar **Q**.
- [ ] Escanear o QR com o seu celular: precisa abrir o `plateia.html` já com a IA funcionando.
- [ ] Abrir o app (admin), gerar dados de demonstração, rodar os testes 1×.
- [ ] Fechar tudo que notifica: WhatsApp Web, e-mail, Teams.
- [ ] Reler apenas a seção 5 (respostas) — não o deck inteiro.

**Durante**

- [ ] Fale de frente para a banca nos 15 primeiros segundos.
- [ ] Uma ideia por slide; se travar, olhe o `N`.
- [ ] Na arguição: anote a pergunta antes de responder.
- [ ] Se errar, corrija e siga — não peça desculpas repetidamente.
- [ ] Termine dizendo “obrigado” e pare de falar.

---

## 9. Como ensaiar (3 rodadas)

1. **Rodada 1 — sozinho, sem tempo:** fale cada slide em voz alta olhando só o título. Onde travar, a fala está confusa: encurte.
2. **Rodada 2 — cronometrada:** use o cronômetro do deck. Se passar de 15 min, corte palavras (não slides).
3. **Rodada 3 — para alguém:** peça que faça 3 perguntas da seção 5. Grave. Assista prestando atenção em “né?”, “tipo assim”, mãos no bolso e leitura de slide.

**Meta:** 12–14 min de fala na versão completa, sobrando 1 min de respiro. Nunca chegue ao limite do tempo.

---

## 10. Exportar os slides em PDF

Já existe um PDF pronto com as 31 páginas: [`HeraFit-apresentacao.pdf`](../HeraFit-apresentacao.pdf). Para gerar de novo:

**Pelo navegador:** abra `apresentacao.html` → tecla `P` (ou botão **PDF**) → na janela de impressão:

1. Destino: **Salvar como PDF**.
2. Layout: **Paisagem**.
3. Margens: **Nenhuma**.
4. Marcar **Gráficos de plano de fundo** (senão o tema escuro sai branco).
5. Opcional: “Cabeçalhos e rodapés” **desmarcado**.

**Sem interface** (o mesmo comando que gerou o arquivo atual):

```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless=new --disable-gpu `
  --no-pdf-header-footer --virtual-time-budget=15000 `
  --print-to-pdf="HeraFit-apresentacao.pdf" "file:///$PWD/apresentacao.html"
```

O CSS de impressão já força **um slide por página** em 1280×720, esconde os controles e desliga a animação de entrada (sem isso, a capa saía em branco).

---

## 11. Quando usar cada slide de backup

| Slide | Use quando perguntarem |
| --- | --- |
| B1 · Matriz de rastreabilidade | “Onde isso está no código?” / “Como você garante que implementou tudo?” |
| B2 · Fórmulas implementadas | “De onde vem esse número?” / “Prova essa conta.” |
| B3 · Segurança e privacidade | “E a LGPD?” / “Isso é seguro?” |
| B4 · Decisões técnicas | “Por que não usou X?” |
| B5 · Cronograma executado | “Deu tempo?” / “Como você organizou o trabalho?” |

Para abrir um backup: `G` → clique no slide (ou digite `#25` a `#29` na URL).

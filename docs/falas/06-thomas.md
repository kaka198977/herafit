# Thomas Francisco Spitzner — Coach IA, código agêntico, testes e acessibilidade

**Slides 16, 17, 19 e 20 · 2:55 · você é o dono da IA e da qualidade**

> **Sua missão:** o Coach é o diferencial do trabalho e a parte que a banca mais vai querer testar. Você precisa saber **por que ele não alucina**, **onde fica a chave** e **como o app prova que funciona** (testes + offline).

---

## 1. Seu bloco em uma olhada

| Slide | Título | Tempo | O que está na tela |
| --- | --- | --- | --- |
| 16 | Coach IA | 0:50 | dois motores: local e avançado |
| 17 | Código: IA agêntica | 0:45 | o laço de tool calling com destaque na linha do `thought_signature` |
| 19 | Qualidade: testes | 0:40 | 113 casos em 13 grupos, todos verdes |
| 20 | Acessibilidade e PWA | 0:40 | foco visível, offline, instalação |

---

## 2. Roteiro palavra por palavra

### Slide 16 — Coach IA (0:50)

**Fale:**
> "O Coach tem dois motores com a mesma cara. No padrão, ele é **local**: 18 intenções, respostas determinísticas, funciona sem rede e com ações diretas — como iniciar o treino. E, se o usuário quiser respostas abertas para qualquer pergunta, ele conecta a própria chave de um LLM: o app manda um resumo dos dados, o modelo pode consultar **quatro ferramentas** e a resposta vem em **streaming**. Sem servidor no meio."

**Faça:** comece no modo local: pergunte *"quanto levantar no supino?"* e clique em **Iniciar treino** (mostra a ação direta). Depois troque para a aba **IA avançada** e mostre o cartão de conexão: 5 provedores, chave só no navegador.

### Slide 17 — Código: IA agêntica (0:45)

**Fale:**
> "Este é o trecho que a banca costuma pedir: o motor da IA avançada. Não é um prompt gigante, é um **laço**. O app manda a conversa com a definição de quatro ferramentas, recebe a resposta em streaming e, quando o modelo pede uma ferramenta, executa no próprio navegador, devolve o resultado em JSON e reenvia — até três rodadas. O modelo só fala de números que existem no histórico."

**Faça:** aponte a linha do `extra_content` e conte: *"o Gemini 3 recusa a segunda rodada se o `thought_signature` não voltar — foi um bug real, achado em teste"*. Cite as quatro ferramentas: consultar dados, buscar exercício, calcular alimento, montar treino.

### Saída → Gabriel (slide 18)

> "Só um trecho de código para provar uma afirmação: o app não só registra carga, ele prescreve. **Gabriel**."

### Slide 19 — Qualidade: testes (0:40)

**Fale:**
> "A suíte cobre o domínio: **113 casos em 13 grupos**, rodando em menos de 100 milissegundos, com armazenamento isolado para não tocar nos dados do usuário. Isso permite refatorar sem medo."

**Faça:** peça ao Gabriel para abrir `tests.html` e rodar ao vivo (113 verdes). Cite os grupos mais "de engenharia": progressão de carga, conflito de reserva, migração de dados.

### Slide 20 — Acessibilidade e PWA (0:40)

**Fale:**
> "Duas preocupações atravessaram o projeto: acessibilidade, com **WCAG 2.1 AA** como referência, e funcionamento **offline**, com service worker. O app instala, abre sem rede e continua registrando treino."

**Faça:** mostre o link *"ir para o conteúdo"* aparecendo ao apertar **Tab**. Ative o modo offline no DevTools e recarregue. Comente o cuidado com modais: foco preso, `ESC` fecha, foco volta.

---

## 3. Sua saída de cena

Depois do slide 20: *"Fechando os números e o que não fizemos: **Isadora Barbosa**."*

---

## 4. O que estudar (na ordem, ~60 min)

1. **Dois motores, uma interface.** Local = motor de regras com 18 intenções, determinístico, offline, custo zero, testável. Avançado = LLM real via API, com a chave do próprio usuário.
2. **Por que o local é o padrão**: responde em menos de 1 segundo, sem rede e sem custo. O avançado é *opt-in*.
3. **O que é tool calling (o "laço agêntico")**: o modelo não "sabe" os dados — ele **pede** dados por ferramentas. O app executa, devolve JSON e o modelo responde. É o que impede inventar carga e caloria.
4. **As 4 ferramentas**: consultar seção dos dados, buscar exercício, calcular alimento (gramas → macros) e montar treino.
5. **`thought_signature` (o detalhe que impressiona)**: no Gemini 3, o `tool_call` volta com uma assinatura que **precisa** ser devolvida na rodada seguinte. Sem isso, a API responde 400. Descobrimos em teste e corrigimos guardando o `extra_content`.
6. **Privacidade da IA**: a chave fica **só no `localStorage`** do navegador, mascarada na tela e apagável em "Desconectar". No modo local, nada sai do dispositivo; no avançado, só um resumo dos dados vai ao provedor escolhido.
7. **Fallback**: erro de chave, limite de uso ou falta de rede mostram mensagem clara com "tentar de novo" ou "responder no modo local".
8. **Testes**: 113 casos, 13 grupos, menos de 100 ms, em chave de storage isolada (`herafit.tests.v1`). Não há teste de UI automatizado — está nas limitações.
9. **Acessibilidade**: link de salto, foco visível, contraste, armadilha de foco em modais, `aria` nos componentes. **PWA**: manifest, service worker, cache dos arquivos essenciais.
10. **Se quiser ler:** `js/ai.js` (linhas 534–621) e `docs/PLANO-DE-TESTES.md`.

---

## 5. Perguntas que você responde

| Pergunta | Sua resposta em 2 frases |
| --- | --- |
| "A IA usa ChatGPT?" | "Usa um LLM real, mas de forma opcional: o usuário conecta a própria chave de cinco provedores possíveis — Gemini, Groq, OpenRouter, OpenAI ou endpoint compatível. O modo padrão é local e não usa API nenhuma." |
| "Como evitam que a IA invente números?" | "Ela não recebe os dados prontos para "lembrar": só um resumo, e o detalhe vem por quatro ferramentas que consultam o próprio estado. Sem ferramenta, não há número." |
| "Onde fica a chave? É seguro?" | "No `localStorage` do próprio usuário, mascarada na tela, apagável com um clique — e não existe backend nosso para vazar. É o padrão *bring your own key*: o usuário controla custo e acesso." |
| "E se a internet cair ou a chave estourar o limite?" | "O app mostra uma mensagem clara com duas saídas: tentar de novo ou responder no modo local. Ele nunca fica sem assistente." |
| "O que é o thought_signature?" | "É um campo que o Gemini 3 devolve junto do pedido de ferramenta e exige de volta na rodada seguinte. Sem ele a API recusa a continuação — descobrimos em teste e passamos a preservar o `extra_content`." |
| "113 testes cobrem o quê?" | "O domínio: metabolismo, dieta, sessão de treino, progressão, plano, liga, esportes, quadras, Coach (local e LLM), fotos, CSV, backup e migração. A UI é validada por roteiro, não por teste automatizado." |
| "O app funciona offline de verdade?" | "Sim: o service worker guarda os arquivos essenciais e o app abre e registra treino sem rede. A IA avançada é a única parte que exige conexão." |
| "Acessibilidade foi só contraste?" | "Não: link de salto, foco visível, navegação por teclado, armadilha de foco nos modais, `aria` e respeito a `prefers-reduced-motion`. A referência é WCAG 2.1 AA." |

---

## 6. Não faça

- Não diga "a IA responde qualquer coisa" — ela responde sobre treino, dieta, esporte e recuperação, com os dados do usuário.
- Não diga "GPT" se for Gemini (e vice-versa): diga "LLM" ou "o provedor escolhido".
- Não prometa IA sem chave nem sem rede. Hoje ela depende de conexão e de credencial.
- Não chame os 113 testes de "testes de tela". São de domínio.

---

## 7. Checklist do ensaio

- [ ] Falei os quatro slides em **2:55** ou menos.
- [ ] Ensaei a demo do Coach **com o Gabriel** (pergunta local → ação "Iniciar treino" → aba avançada).
- [ ] Sei explicar tool calling em 2 frases, sem jargão.
- [ ] Sei contar a história do `thought_signature` como um achado, não como um erro.
- [ ] Decorei que a chave fica no navegador do usuário e que 5 provedores são suportados.
- [ ] Sei as duas frases de passagem (para o Gabriel e para a Isadora Barbosa).

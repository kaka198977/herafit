# Cauã Roberto Maciel — Fundamentação, metodologia e requisitos

**Slides 6–8 · 2:20 · você é o "guardião da base científica"**

> **Sua missão:** provar que nenhuma regra do app foi inventada. Cada cálculo tem uma fonte; cada requisito tem um destino. Você também é o dono das **fórmulas** na arguição (backup **B2**) e do **cronograma** (backup **B5**).

---

## 1. Seu bloco em uma olhada

| Slide | Título | Tempo | O que está na tela |
| --- | --- | --- | --- |
| 6 | Fundamentação teórica | 1:00 | fisiologia + computação, com as fontes |
| 7 | Metodologia | 0:40 | pesquisa aplicada + Design Science em 3 ciclos |
| 8 | Requisitos | 0:40 | 54 requisitos: 36 RF + 18 RNF, rastreáveis |
| B2 | Backup · Fórmulas implementadas | — | só se perguntarem das contas |
| B5 | Backup · Cronograma executado | — | só se perguntarem de prazo |

---

## 2. Roteiro palavra por palavra

### Slide 6 — Fundamentação teórica (1:00)

**Fale:**
> "Cada regra do app tem uma fonte. As cargas seguem **sobrecarga progressiva**; o gasto energético usa **Mifflin-St Jeor** para a taxa metabólica e o **Compendium** para o custo das atividades; a estimativa de força máxima usa **Epley**. Do lado da computação, **PWA**, **WCAG** e engenharia de software orientam a construção."

**Faça:** não leia autor por autor — agrupe em "fisiologia" e "computação". Diga qual fórmula está implementada e onde: tudo em `store.js`.

### Slide 7 — Metodologia (0:40)

**Fale:**
> "A pesquisa é aplicada, de abordagem qualitativa, com objetivo exploratório e procedimento de **pesquisa-ação**: cada ciclo de Design Science gerou um protótipo, que foi avaliado e virou requisito do ciclo seguinte. Foram três ciclos: o primeiro estruturou o domínio, o segundo integrou esporte, quadras e liga, e o terceiro fechou qualidade, acessibilidade e a IA."

**Faça:** explique o ciclo em 20 segundos, sem decorar as seis caixas do diagrama. Se perguntarem de validação com usuários: **está nas limitações — a validação foi técnica**.

### Slide 8 — Requisitos (0:40)

**Fale:**
> "São 54 requisitos rastreáveis: 36 funcionais e 18 não funcionais. Cada requisito aponta para o arquivo que o implementa, para o teste que o cobre e, quando existe, para a captura de tela que comprova."

**Faça:** cite os três requisitos mais difíceis (progressão segura, conflito de reserva e assistente sem alucinar) — eles mostram engenharia, não só tela. Se a banca pedir a matriz: `docs/REQUISITOS.md`.

---

## 3. Suas duas entradas extras

**Se a banca pedir as contas → backup B2 (Fórmulas).** Decore os três números do exemplo:

| Conta | Resultado | Onde está |
| --- | --- | --- |
| TMB (Mifflin-St Jeor) do perfil de exemplo | **1.774 kcal** | `Store.bmr()` |
| Futebol, 60 min, intensidade média | **672 kcal** | `Store.sportKcal()` / Compendium |
| 1RM estimado de 90 kg × 8 | **101,3 kg** | `Store.e1rm()` (Epley) |

**Se perguntarem de prazo → backup B5 (Cronograma).** Três ciclos, cada um terminando com o app funcionando — nunca código quebrado.

---

## 4. Sua saída de cena

> "Requisitos definidos. Agora **Gabriel** mostra como isso está construído por dentro — três camadas e uma única chave de estado."

---

## 5. O que estudar (na ordem, ~50 min)

1. **Mifflin-St Jeor** — a fórmula da taxa metabólica basal: `10×peso + 6,25×altura − 5×idade + 5 (homem) / −161 (mulher)`. Saiba explicar *por que ela e não Harris-Benedict*: é mais precisa na população atual e é a referência usada em nutrição.
2. **Compendium of Physical Activities** — tabela de MET/kcal por minuto por modalidade. O app multiplica pelo peso e pela intensidade.
3. **Epley** — `1RM = peso × (1 + reps/30)`. Serve para comparar séries diferentes na mesma régua.
4. **Sobrecarga progressiva** — o princípio do treinamento de força: aumentar estímulo de forma controlada. No app: só sobe carga quando todas as séries são completadas (+2,5 kg).
5. **Design Science Research / pesquisa-ação** — construir um artefato e avaliá-lo em ciclos. Nome dos autores está no TCC; o que você precisa saber é *o ciclo*: requisito → protótipo → avaliação → novo requisito.
6. **WCAG 2.1 AA e PWA** — acessibilidade (contraste, foco visível, navegação por teclado) e aplicação web instalável/offline. Se aprofundarem, quem responde é o **Thomas**.
7. **Requisito funcional x não funcional** — exemplo prático: "registrar treino" é funcional; "funcionar offline" e "carregar em menos de 1 s" são não funcionais.
8. **Rastreabilidade** — requisito → código → teste → captura. A matriz está em `docs/REQUISITOS.md`.
9. **Se quiser ler o TCC:** capítulo de fundamentação e o de metodologia. Nada além disso.

---

## 6. Perguntas que você responde

| Pergunta | Sua resposta em 2 frases |
| --- | --- |
| "De onde vêm essas fórmulas?" | "Mifflin-St Jeor para a taxa metabólica basal, Compendium of Physical Activities para o gasto por modalidade e Epley para a estimativa de 1RM. As três estão implementadas no `store.js` e cobertas por teste com valores conhecidos." |
| "Por que Mifflin e não Harris-Benedict?" | "Mifflin-St Jeor é mais precisa na população atual e é a referência mais usada em nutrição clínica. Harris-Benedict superestima o gasto em boa parte dos casos." |
| "O que é Design Science e por que usou?" | "É a metodologia em que você constrói um artefato e o avalia em ciclos. Foi o que permitiu que cada protótipo virasse requisito do ciclo seguinte — três ciclos, três versões funcionais." |
| "O que mudou em cada ciclo?" | "O ciclo 1 estruturou domínio, perfil e treino; o ciclo 2 integrou esporte, quadras, liga, agenda e PWA; o ciclo 3 fechou qualidade, acessibilidade, IA e as fotos reais." |
| "Quantos requisitos e como garante rastreabilidade?" | "54: 36 funcionais e 18 não funcionais. Cada linha da matriz aponta arquivo, teste e captura — está em `docs/REQUISITOS.md`." |
| "Por que não validou com usuários?" | "A validação foi técnica: 113 testes automatizados e um roteiro de validação das 11 telas. Um estudo com usuários é declarado como limitação e como trabalho futuro." |
| "Qual a conta do futebol?" | "60 minutos de futebol recreativo a intensidade média dão 672 kcal para o perfil de exemplo, pelo kcal/min do Compendium ajustado por peso. A conta está no backup B2." |

---

## 7. Não faça

- Não leia autor por autor. A banca não quer a lista de referências: quer saber **onde a regra está no código**.
- Não diga "usamos a fórmula do Harris-Benedict" (é Mifflin).
- Não invente número de usuários testados. Não houve.
- Não confunda requisito com funcionalidade: 54 requisitos cobrem 11 telas, não são 54 telas.

---

## 8. Checklist do ensaio

- [ ] Falei os três slides em **2:20** ou menos.
- [ ] Sei as três fórmulas de cabeça (nome + para que serve + onde está no código).
- [ ] Decorei os três números do backup B2: 1.774 kcal, 672 kcal, 101,3 kg.
- [ ] Sei os três ciclos na ordem, cada um com uma frase.
- [ ] Decorei a frase de passagem para o Gabriel.

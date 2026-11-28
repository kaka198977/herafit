# Ana Vitória Maria da Costa — Abertura

**Slides 1–5 · 3:30 · você abre a apresentação e apresenta o grupo**

> **Sua missão:** a plateia precisa entender *o que é o HeraFit* em 20 segundos e *por que ele precisava existir* em 2 minutos. Você é a âncora: se você começar tranquila, os outros cinco ficam tranquilos.
>
> Não leia o slide. O slide tem palavra-chave; a frase está no painel `N` do deck (que tem exatamente este roteiro).

---

## 1. Seu bloco em uma olhada

| Slide | Título | Tempo | O que está na tela |
| --- | --- | --- | --- |
| 1 | Capa | 0:20 | marca, título, os seis integrantes |
| 2 | Roteiro da apresentação | 0:30 | os seis blocos |
| 3 | Problema | 1:00 | quatro apps separados vs. histórico picado |
| 4 | Trabalhos relacionados | 0:50 | comparação de 5 apps, linha do HeraFit em verde |
| 5 | Objetivos | 0:50 | objetivo geral + seis específicos |

---

## 2. Roteiro palavra por palavra

### Slide 1 — Capa (0:20)

**Fale:**
> "Boa tarde. Meu nome é Ana Vitória e este é o **HeraFit** — uma plataforma web que integra treino de força, nutrição, esporte e competição em um único lugar, funcionando offline e sem enviar nenhum dado do usuário para fora do dispositivo. Somos seis: eu, Cauã, Gabriel, Isadora Barbosa, Isadora Rodrigues e Thomas."

**Faça:** olhe para a banca (não para a tela) nos dois primeiros segundos. Respire antes de começar — este slide serve para você se situar.

### Slide 2 — Roteiro da apresentação (0:30) *(opcional: sai na versão enxuta)*

**Fale:**
> "A apresentação tem seis blocos: problema, fundamentação, solução, demonstração, resultados e conclusão. A demonstração é o centro — o resto existe para justificar as decisões que vocês vão ver na tela. São cerca de 17 minutos, com o app rodando ao vivo."

**Faça:** aponte os blocos com a mão, não leia os seis. Se a banca avisar que o tempo é curto, diga: *"posso pular a fundamentação e ir direto para a demonstração"*.

### Slide 3 — Problema (1:00)

**Fale:**
> "Quem treina hoje precisa de três ou quatro aplicativos: um para a ficha, um para a dieta, um para o esporte — e nenhum para a motivação. O resultado é um histórico picado, que não conversa entre si, e a adesão cai justamente quando o retorno visual desaparece. Nossa pergunta de pesquisa foi: **é possível integrar treino, nutrição, esporte e competição em uma aplicação web única, que funcione offline e mantenha o dado de saúde sob controle de quem treina?**"

**Faça:** mostre os quatro cartões com a mão ("um app para cada coisa"). Termine lendo a pergunta de pesquisa — ela é a espinha dorsal do trabalho e volta em todos os blocos seguintes.

### Slide 4 — Trabalhos relacionados (0:50) *(opcional)*

**Fale:**
> "Comparamos cinco aplicativos de referência. Nenhum cobre as quatro frentes ao mesmo tempo — e nenhum combina isso com funcionamento offline e ausência de cadastro. A lacuna não é fazer melhor cada função isolada: é fazer tudo conversar."

**Faça:** destaque a linha do HeraFit, que está em verde. **Não fale mal dos concorrentes** — são referências de mercado, não adversários. Se perguntarem como foi feita a comparação: *"análise de recursos públicos divulgados, em novembro de 2026"*.

### Slide 5 — Objetivos (0:50)

**Fale:**
> "O objetivo geral é construir e avaliar esse artefato. Os específicos são os seis passos mensuráveis que vocês vão verificar slide a slide: requisitos, modelo de domínio, seis módulos, recomendações locais, offline e acessibilidade, e validação automatizada."

**Faça:** leia o objetivo geral inteiro — é o que a banca vai cobrar no fim. Se perguntarem *"o que é avaliar?"*: **113 testes automatizados + roteiro de validação documentado**.

---

## 3. Sua saída de cena

Depois do slide 5, **passe a palavra com esta frase** (decore):

> "Se esse é o objetivo, o primeiro passo é saber em que base científica cada regra se apoia. **Cauã** vai mostrar de onde vêm as fórmulas e como os requisitos foram levantados."

Aí você recua meio passo e fica de frente para a banca.

---

## 4. O que estudar (na ordem, ~40 min)

1. **O produto em uma frase.** Treino + dieta + esporte + liga, num app só, offline, sem cadastro, com os dados no aparelho. Se você só decorar isso, já passa no primeiro minuto.
2. **Os quatro apps do problema** (slide 3). Saiba dar um exemplo de cada frente e por que eles não conversam.
3. **A pergunta de pesquisa** (slide 3, última frase). Decore: é a frase que amarra o TCC.
4. **Os cinco concorrentes e a lacuna** (slide 4): ninguém tem as quatro frentes + offline + sem cadastro ao mesmo tempo.
5. **Objetivo geral x específicos** (slide 5): 1 geral + 6 específicos, e cada específico virou uma seção do TCC.
6. **O que significa "avaliar o artefato"**: 113 testes automatizados (13 grupos) + roteiro de validação das 11 telas. É validação **técnica**, não com usuários — isso está nas limitações, e quem responde é o Cauã e a Isadora Rodrigues.
7. **Onde está no projeto:** `docs/REQUISITOS.md` (escopo) e `docs/ROTEIRO-APRESENTACAO.md` §2 (abertura). Visão rápida: `README.md`.

---

## 5. Perguntas que você responde

| Pergunta | Sua resposta em 2 frases |
| --- | --- |
| "Por que esse tema?" | "Porque a fragmentação é o motivo real do abandono: o usuário tem quatro apps e nenhum histórico único. O HeraFit parte do princípio de que adesão depende de retorno visual integrado." |
| "Qual é a lacuna que vocês identificaram?" | "Nenhum dos cinco apps comparados reúne treino, dieta, esporte e competição com offline e sem cadastro. A lacuna é a integração, não a função isolada." |
| "Como compararam os aplicativos?" | "Análise de recursos públicos divulgados por cada um, em novembro de 2026, organizada em uma matriz de presença e ausência. Não foi teste de usabilidade com usuários." |
| "Quantos requisitos e o que é rastreável?" | "54 requisitos: 36 funcionais e 18 não funcionais. Cada um aponta para o arquivo que implementa, o teste que cobre e a captura que comprova — a matriz está em `docs/REQUISITOS.md`." |
| "Qual objetivo específico foi mais difícil?" | "Os seis módulos conversando sem backend: cada decisão de estado afeta treino, dieta e liga ao mesmo tempo. O Gabriel responde a parte técnica com mais detalhe." |
| "Isso não é só mais um app de treino?" | "App de treino não tem liga, quadra nem dieta no mesmo histórico. E o diferencial de engenharia é rodar offline, sem cadastro e sem nenhuma dependência externa." |

**Se a pergunta for de outro bloco:** *"Essa é uma pergunta de arquitetura — o Gabriel responde com precisão."* (e passe a palavra).

---

## 6. Não faça

- Não comece com "bom, né, então…". Comece com "Boa tarde."
- Não leia os seis blocos do slide 2 — aponte.
- Não diga "é um app simples" nem "é só um TCC".
- Não prometa usuários reais, app nativo ou wearable: nada disso existe.

---

## 7. Checklist do ensaio

- [ ] Falei o bloco inteiro em voz alta 2× e coube em **3:30** ou menos.
- [ ] Decorei a frase de passagem para o Cauã.
- [ ] Sei responder às 6 perguntas da seção 5 sem olhar.
- [ ] Sei dizer a pergunta de pesquisa sem ler.
- [ ] Abri o deck e conferi que meu nome aparece nos slides 1–5 (painel `N` e sumário `G`).

# Isadora Rodrigues de Lima — Demonstração de dieta, esportes e liga + fechamento

**Slides 13, 14, 15 e 23–26 · 3:05 · você faz a segunda demo e fecha a apresentação**

> **Sua missão:** você é a última voz que a banca ouve. A demo de dieta/esporte mostra que o app é integrado de verdade; o fechamento (conclusão + agradecimento) é o que fica na memória.
>
> O Gabriel opera o app. Você fala e aponta.

---

## 1. Seu bloco em uma olhada

| Slide | Título | Tempo | O que está na tela |
| --- | --- | --- | --- |
| 13 | Demonstração: dietas | 0:45 | diário alimentar com foto por alimento |
| 14 | Demonstração: esportes e quadras | 0:40 | gasto por modalidade + reserva de quadra |
| 15 | Demonstração: liga e progresso | 0:30 | ranking e evolução |
| 23 | Trabalhos futuros | 0:25 | backend, ligas reais, wearables, E2E |
| 24 | Conclusão | 0:25 | as três contribuições |
| 25 | Referências | 0:10 | não leia — deixe no ar |
| 26 | Encerramento | 0:10 | agradecimento e abertura para perguntas |

---

## 2. Roteiro palavra por palavra

### Slide 13 — Demonstração: dietas (0:45)

**Fale:**
> "No diário alimentar, registrar leva três toques: buscar, ajustar a porção e adicionar. Cada alimento tem foto real, e o recálculo de macros é imediato."

**Faça:** peça "frango" e ajuste para **150 g** ao vivo. Mostre o impacto na meta do dia e na água. Comente o acervo: **77 alimentos, uma foto por alimento**.

### Slide 14 — Demonstração: esportes e quadras (0:40)

**Fale:**
> "O módulo esportivo calcula o gasto a partir do kcal por minuto de cada modalidade, ajustado por peso e intensidade, e permite reservar quadra. Duas reservas no mesmo horário são bloqueadas — e a reserva aparece na agenda integrada."

**Faça:** registre uma atividade de 60 min e mostre o gráfico semanal. **Tente o conflito de horário** — é a regra mais visível para a banca. Depois mostre a agenda juntando treino e reserva.

### Slide 15 — Demonstração: liga e progresso (0:30) *(opcional)*

**Fale:**
> "A liga transforma constância em disputa: ranking por treinos, carga e hidratação. O progresso consolida volume, recordes e medidas."

**Faça:** seja honesta — **os rivais são simulados** (limitação declarada). Mostre o destaque da posição do usuário e pule rápido: o diferencial vem a seguir.

### Slide 23 — Trabalhos futuros (0:25)

**Fale:**
> "O caminho natural é backend com autenticação, ligas entre usuários reais, integração com wearables, testes ponta a ponta e um modelo local no dispositivo para respostas abertas sem rede."

**Faça:** ordene por prioridade — **backend primeiro**. Não abra demais: 25 segundos.

### Slide 24 — Conclusão (0:25)

**Fale:**
> "Concluímos que é possível entregar um produto com regras de negócio reais, acessibilidade, offline e testes usando apenas a plataforma web — e mantendo o dado de saúde sob controle de quem treina. As três contribuições são a **integração**, o **assistente explicável** e a **engenharia sem dependências**."

**Faça:** feche olhando para a banca, não para o slide. Não repita a lista de funcionalidades.

### Slide 25 — Referências (0:10)

**Não leia.** Deixe no ar durante as perguntas — a banca costuma conferir uma ou outra. Se pedirem a fonte de uma fórmula, aponte a referência e diga onde está implementada (quem detalha é o Cauã).

### Slide 26 — Encerramento (0:10)

**Fale:**
> "Obrigado. Ficamos à disposição para as perguntas — e, se quiserem, podemos abrir o app ao vivo para qualquer funcionalidade que tenha ficado em dúvida."

**Faça:** aguarde a primeira pergunta **em silêncio**, sem preencher o vazio. Anote a pergunta antes de responder (ganha 2 segundos de raciocínio).

---

## 3. Suas duas entradas e a saída final

| Depois de | Diga |
| --- | --- |
| Slide 15 | "Falta o diferencial: **Thomas** mostra o assistente que responde com os dados do próprio usuário." |
| Slide 26 | (fim) — respire, sorria e espere a banca. Não saia andando. |

---

## 4. O que estudar (na ordem, ~50 min)

1. **Três toques para registrar alimento**: buscar → ajustar porção (gramas) → adicionar. O macro é recalculado na hora a partir da tabela por 100 g.
2. **Por que foto em cada alimento**: reconhecimento visual reduz erro de escolha e é diferencial de usabilidade (77 alimentos, uma foto cada).
3. **Gasto esportivo**: `kcal/min da modalidade × minutos × ajuste de peso/intensidade`. Não é prescrição médica — é estimativa por referência (Compendium).
4. **Regra de conflito de reserva**: duas reservas na mesma quadra e horário são bloqueadas por validação de intervalo. É o requisito mais "de engenharia" que aparece na tela.
5. **Agenda integrada**: treino planejado + reserva de quadra no mesmo calendário.
6. **Liga**: ranking por treinos, carga e hidratação; rivais **simulados** (limitação).
7. **As três contribuições da conclusão** (decore a ordem): integração → assistente explicável → engenharia sem dependências.
8. **Os 5 trabalhos futuros**, com backend em primeiro lugar.
9. **Se quiser ler:** `docs/ROTEIRO-APRESENTACAO.md` §3.3 a §3.5 e §7 (encerramento).

---

## 5. Perguntas que você responde

| Pergunta | Sua resposta em 2 frases |
| --- | --- |
| "De onde vem a tabela de alimentos?" | "De tabelas de composição nutricional de referência, com valores por 100 g, e as fotos são reais, uma por alimento. O cálculo da porção é proporcional e imediato." |
| "O gasto calórico do esporte é confiável?" | "É uma estimativa por kcal/min da modalidade ajustada por peso e intensidade, com base no Compendium. Serve para orientar, não é prescrição — está declarado nas limitações." |
| "Como impede duas reservas no mesmo horário?" | "Por validação de intervalo: se o horário cruza uma reserva existente na mesma quadra, o app bloqueia e mostra o conflito. Dá para ver ao vivo na demo." |
| "O ranking é justo? Como é calculado?" | "A liga pontua treinos concluídos, carga acumulada e hidratação no período. Os rivais são simulados — liga entre usuários reais exige backend e está nos trabalhos futuros." |
| "Qual é a maior contribuição do trabalho?" | "A integração: treino, dieta, esporte e competição no mesmo histórico, o que nenhum dos cinco apps comparados faz. As outras duas são o assistente explicável e a engenharia sem dependências." |
| "O que vocês fariam diferente se recomeçassem?" | "Começaríamos pelo modelo de dados (a chave única versionada) antes das telas — ela condicionou tudo. E teríamos testes ponta a ponta desde o segundo ciclo." |
| "Por que não um app nativo?" | "Porque o requisito era funcionar em qualquer navegador, offline e instalável, sem loja e sem build. PWA entrega isso com um único código." |

---

## 6. Não faça

- Não narre cliques ("agora eu vou aqui em…"). Diga o **benefício**: "registrar leva três toques".
- Não esconda que os rivais são simulados.
- Não leia as referências.
- **Não termine com "é isso"**. Termine com "Obrigado. Ficamos à disposição para as perguntas."
- Não saia do lugar antes da primeira pergunta da banca.

---

## 7. Checklist do ensaio

- [ ] Falei os sete slides em **3:05** ou menos.
- [ ] Ensaei a demo da dieta e do conflito de reserva **com o Gabriel clicando**.
- [ ] Decorei as três contribuições na ordem.
- [ ] Decorei a frase final, palavra por palavra.
- [ ] Sei o que responder se a banca perguntar de fórmula (passo para o Cauã) ou de código (Gabriel).
- [ ] Conferi no sumário (`G`) que os slides 13–15 e 23–26 estão no meu nome.

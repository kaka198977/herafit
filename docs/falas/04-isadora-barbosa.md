# Isadora Barbosa — Demonstração de treino + resultados e limitações

**Slides 11, 12, 21 e 22 · 2:55 · você é a voz da demonstração**

> **Sua missão:** você é a pessoa que faz o app acontecer na frente da plateia. A demo é o centro da apresentação — se ela travar, a banca lembra disso. Por isso: **o Gabriel opera, você fala**. Você aponta, ele clica.
>
> Você tem **duas entradas**: a demo do treino (11–12) e o fechamento dos números (21–22).

---

## 1. Seu bloco em uma olhada

| Slide | Título | Tempo | O que está na tela |
| --- | --- | --- | --- |
| 11 | Demonstração: início e treinos | 1:00 | tela de início do app + fichas por dia |
| 12 | Demonstração: sessão e progressão | 0:50 | sessão ativa, séries marcadas, resumo |
| 21 | Resultados | 0:35 | os números do artefato |
| 22 | Limitações e ameaças à validade | 0:30 | o que **não** foi feito |

---

## 2. Roteiro palavra por palavra

### Slide 11 — Demonstração: início e treinos (1:00)

**Fale:**
> "Esta é a tela de início: em uma olhada o usuário vê o treino do dia, o score de adesão, as calorias e a água. Ao lado, as fichas por dia da semana, com a divisão muscular e o total de séries."

**Faça (peça ao Gabriel, um dedo para cada ação):**
1. Início → aponte o **score 0–100** e diga: *"é adesão, não performance"*.
2. Aba **Treinos** → mostre que cada ficha tem **foto real** do exercício.
3. Se o tempo estiver curto, pule direto para a sessão no slide seguinte.

### Slide 12 — Demonstração: sessão e progressão (0:50)

**Fale:**
> "Durante o treino, cada série é marcada e a sessão sobrevive a recarregar a página. Ao finalizar, o app mostra volume e duração — e só aumenta a carga dos exercícios em que todas as séries foram completadas."

**Faça:**
1. Inicie a sessão e marque 3 séries.
2. **Recarregue a página ao vivo** (F5) — é o momento de maior impacto da demo: a sessão continua lá (RNF-09).
3. Finalize e mostre o resumo com volume e duração.

### Slide 21 — Resultados (0:35)

**Fale:**
> "Em números: 11 telas, 58 exercícios com foto real, 77 alimentos com foto, 8 modalidades, 4 quadras, 113 testes verdes, 9.320 linhas de JavaScript e **nenhuma dependência externa**."

**Faça:** deixe a banca ler por 3 segundos **antes** de falar. Termine pelo "0 dependências" — é o diferencial de engenharia. Não prometa métrica que não foi medida.

### Slide 22 — Limitações e ameaças à validade (0:30)

**Fale:**
> "As limitações são conscientes e declaradas: sem backend, rivais simulados, estimativas calóricas que não são prescrição e validação técnica, sem teste com usuários externos."

**Faça:** declare com o queixo erguido. **Declarar limitação não tira nota; esconder, sim.** Diferencie limitação de defeito: nada aqui é bug, é escopo. Emende nos trabalhos futuros (que são da Isadora Rodrigues).

---

## 3. Suas duas saídas de cena

| Depois de | Diga |
| --- | --- |
| Slide 12 | "Do treino para o prato: **Isadora Rodrigues** mostra o segundo módulo." |
| Slide 22 | "O que vem depois disso? **Isadora Rodrigues**." |

---

## 4. O que estudar (na ordem, ~45 min)

1. **O que é o "score do dia"**: 0–100 que combina treino (30), calorias dentro da faixa (25), proteína (20), água (15) e esporte (10). É **adesão**, não performance — decore essa frase.
2. **Ficha x sessão**: ficha é o plano (exercícios, séries, reps, carga); sessão é a execução do dia, com cada série marcada e o tempo correndo.
3. **Persistência da sessão ativa**: se recarregar o navegador no meio do treino, nada se perde. É o requisito RNF-09 e o momento mais forte da demo.
4. **O que a finalização grava**: data, duração, séries feitas, volume total (kg) e itens por exercício — é o que alimenta progresso, recordes e liga.
5. **Progressão**: só sobe carga quando todas as séries foram completadas (+2,5 kg). Segurança antes de performance.
6. **Os números do slide 21** (decore 4): 11 telas, 58 exercícios, 77 alimentos, 113 testes, 0 dependências.
7. **As 4 limitações do slide 22**, na ordem em que você vai falar.
8. **Se quiser ler:** `docs/ROTEIRO-APRESENTACAO.md` §3.2 (treinos) e §5 (resultados e limitações).

---

## 5. Perguntas que você responde

| Pergunta | Sua resposta em 2 frases |
| --- | --- |
| "O que é esse score?" | "É um índice de adesão de 0 a 100: treino, calorias na faixa da meta, proteína, água e esporte. Ele não mede performance nem substitui avaliação física." |
| "Se eu fechar o navegador no meio do treino, perco?" | "Não. A sessão ativa é persistida a cada série marcada — recarregar ou fechar e voltar mantém tudo." |
| "Como o app decide aumentar a carga?" | "Só quando todas as séries do exercício foram completadas, com +2,5 kg na ficha seguinte. É progressão conservadora e coberta por teste." |
| "Por que os recordes são por e1RM?" | "Porque pesos e repetições diferentes não são comparáveis diretamente. O e1RM normaliza tudo na mesma régua — o Gabriel explica a conta." |
| "Esses números são medidos ou estimados?" | "Telas, exercícios, alimentos, modalidades e testes são contagens reais do artefato. Já o gasto calórico é estimativa por referência, não prescrição — e isso está nas limitações." |
| "Por que não testaram com usuários?" | "A validação foi técnica: testes automatizados e roteiro de validação das telas. Estudo com usuários é declarado como limitação e está nos trabalhos futuros." |
| "Os rivais da liga são reais?" | "Não, são simulados — é limitação declarada. A liga entre usuários reais exige backend, que está nos trabalhos futuros." |

---

## 6. Não faça

- **Não clique você mesma.** Peça ao Gabriel com um dedo. Mão no notebook de outro é o que mais atrapalha uma demo em grupo.
- Não narre o que está fazendo ("agora eu vou clicar aqui") — diga o que **o usuário ganha** com aquilo.
- Não deixe a demo passar de 1:50. Se travar: "vou seguir para o próximo ponto" e siga.
- Não diga "a demo não está funcionando". Diga: "esse é o comportamento, e ele está documentado".
- Não maquie número. Se não foi medido, não cite.

---

## 7. Checklist do ensaio

- [ ] Falei os quatro slides em **2:55** ou menos.
- [ ] Ensaei a demo **com o Gabriel** pelo menos 2×, com ele clicando.
- [ ] Sei o que fazer se o app não abrir (o Gabriel tem o ZIP extraído e o `rede.cmd`).
- [ ] Decorei "é adesão, não performance".
- [ ] Decorei 4 números do slide 21 e as 4 limitações do 22.
- [ ] Decorei minhas duas frases de passagem.

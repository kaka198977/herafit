# Gabriel Kaique Correia da Luz — Arquitetura, dados e o código da carga

**Slides 9, 10 e 18 · 2:15 · você é o dono técnico (e o operador do notebook)**

> **Sua missão:** mostrar que o app é engenharia, não tela bonita. Você tem **duas entradas**: a primeira (slides 9–10) explica como está construído; a segunda (slide 18) volta com código na mão para provar que o app prescreve carga.
>
> **Você também é o operador.** Só você toca no teclado: deck, app e QR. Os outros pedem com um gesto de dedo.

---

## 1. Seu bloco em uma olhada

| Slide | Título | Tempo | O que está na tela |
| --- | --- | --- | --- |
| 9 | Arquitetura | 0:50 | três camadas, setas de dependência |
| 10 | Modelo de dados | 0:40 | uma chave versionada + migração + exportação |
| 18 | Código: carga e recorde | 0:45 | `exercisePR()` com e1RM + cartões da regra |
| B1 | Backup · Matriz de rastreabilidade | — | se pedirem "onde isso está no código?" |
| B3 | Backup · Segurança e privacidade | — | se pedirem de segurança/LGPD |
| B4 | Backup · Decisões técnicas | — | se pedirem "por que não usou X?" |

---

## 2. Roteiro palavra por palavra

### Slide 9 — Arquitetura (0:50)

**Fale:**
> "A arquitetura é em três camadas: conteúdo, domínio e apresentação. Não usei framework nem build: são scripts clássicos, o que permite abrir o arquivo direto no navegador, sem instalar nada — e mantém a separação de responsabilidades que um framework daria."

**Faça:** use a mão para mostrar as setas — **as views nunca falam com o armazenamento direto**. Diga que `store.js` é o coração testável: 113 testes rodam sem UI.

### Slide 10 — Modelo de dados (0:40) *(opcional: sai na versão enxuta)*

**Fale:**
> "Todo o estado vive em uma única chave versionada do localStorage. Há migração automática da chave antiga, exportação em JSON para backup e CSV para análise externa."

**Faça:** mostre que a versão está na própria chave (`herafit.state.v1`). Explique a migração: quem já usava a versão anterior não perde dados. Feche com privacidade: **nada sai do dispositivo** (é o RNF-05).

### Saída 1 → Isadora Barbosa

> "Com a estrutura definida, **Isadora Barbosa** mostra como isso aparece para quem usa — com o app aberto ao vivo."

*(Aqui você troca de janela: deixa o deck e abre o app, já no Início. Deixe o app pronto **antes** de passar a palavra.)*

### Slide 18 — Código: carga e recorde (0:45)

**Fale:**
> "Só um trecho de código para provar uma afirmação: o app não só registra carga, ele prescreve. Toda série concluída vira um **e1RM** pela fórmula de Epley, o que permite comparar 30 kg por 10 repetições com 34 kg por 6 na mesma régua — recorde é o maior e1RM do histórico, não o maior peso solto. E quando o usuário fecha todas as séries de um exercício, a próxima ficha já vem com **2,5 kg a mais**: sobrecarga progressiva sem planilha."

**Faça:** aponte a linha `const e = e1rm(it.weight, it.reps)` na tela. Se a banca gostar, mostre a ficha com a carga subindo depois de uma sessão completa. **Antecipe a crítica**: "é uma regra simples e conservadora, 2,5 kg, coberta por teste automatizado".

---

## 3. Suas saídas de cena

| Depois de | Diga |
| --- | --- |
| Slide 10 | "Com a estrutura definida, **Isadora Barbosa** mostra o app rodando ao vivo." |
| Slide 18 | "E como garantimos que isso não quebra? **Thomas**." |

---

## 4. O que estudar (na ordem, ~60 min)

1. **As três camadas** (slide 9): `data.js` (conteúdo) → `store.js` (domínio, regras e persistência) → `views/` (apresentação). Regra de ouro: **view não escreve no storage**; ela chama o `Store`.
2. **Por que não React/framework**: sem build, abre com duplo clique, funciona em `file://`, zero dependências, mesma separação de responsabilidades. O que se perde: reatividade automática e roteamento prontos.
3. **Estado único e versionado**: chave `herafit.state.v1`; `load()` normaliza campos faltando (testa se cada coleção é array) e migra nomes antigos; `save()` trata quota cheia.
4. **Exportação**: JSON completo (backup) e CSV com separador `;` e `pt-BR` (abre no Excel sem ajuste).
5. **e1RM / Epley** (slide 18): `peso × (1 + reps/30)`; o PR é o **maior e1RM**, não o maior peso; progressão de +2,5 kg só quando **todas** as séries são completadas.
6. **Privacidade/LGPD** (backup B3): não existe servidor, então não existe vazamento de servidor; não há CSP formal (limitação declarada); limpar o cache apaga os dados — a mitigação é o backup em JSON.
7. **Se quiser ler o TCC:** capítulo de arquitetura/modelagem e `docs/ARQUITETURA.md` + `docs/MODELO-DE-DADOS.md` (são curtos).

---

## 5. Perguntas que você responde

| Pergunta | Sua resposta em 2 frases |
| --- | --- |
| "Por que não usou React/Vue?" | "Porque o requisito era rodar abrindo o arquivo, sem instalar nada e sem build — e a separação em camadas que um framework dá eu obtive com três arquivos e um contrato claro. O que se perde é reatividade automática; o ganho é portabilidade e zero dependências." |
| "Onde ficam os dados? E se o usuário limpar o cache?" | "Em uma única chave do `localStorage`, versionada. Se limpar o cache, os dados vão embora — por isso existe exportação JSON de backup e CSV para análise." |
| "Como o app calcula o recorde?" | "Por e1RM (Epley): cada série concluída vira uma estimativa de 1RM, e o recorde é o maior valor do histórico. Assim 30 kg × 10 e 34 kg × 6 são comparáveis." |
| "Por que +2,5 kg e não mais?" | "É conservador de propósito: progressão segura é requisito de domínio, não atalho de performance. E só sobe quando todas as séries do exercício foram completadas." |
| "Isso é seguro? Tem autenticação?" | "Não há autenticação porque não há servidor: o dado de saúde fica no dispositivo do próprio usuário. É o padrão de privacidade do projeto — e a ausência de CSP formal está declarada como limitação." |
| "Como sabe que não quebrou ao mudar algo?" | "113 testes automatizados rodam em menos de 100 ms e cobrem o domínio sem tocar na UI — inclusive migração de dados e progressão de carga." |
| "Dá para multiusuário / liga entre pessoas reais?" | "Só com backend, autenticação e modelagem relacional — está nos trabalhos futuros. O modelo de dados já está documentado para essa evolução." |

---

## 6. Não faça

- Não diga que o app "não tem arquitetura porque é pequeno". Ele tem três camadas explícitas.
- Não chame o `localStorage` de banco de dados. É armazenamento local do navegador, chave única versionada.
- Não prometa backend. Não existe.
- **Não mexa no teclado enquanto outra pessoa fala.** Prepare a próxima tela antes de passar a palavra.

---

## 7. Checklist do ensaio

- [ ] Falei os três slides em **2:15** ou menos.
- [ ] Sei explicar as três camadas em uma frase e com as mãos.
- [ ] Tenho a resposta pronta para "por que não React?" (decisão → alternativa → o que se perde).
- [ ] Sei a conta do e1RM com números e por que comparar por e1RM.
- [ ] Ensaiei a troca de janela (deck → app) sem aparecer a área de trabalho.
- [ ] Conferi no sumário (`G`) que os slides 9, 10 e 18 estão no meu nome.

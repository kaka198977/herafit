# Roteiro de apresentação — HeraFit

Guia para a defesa do TCC. Tempo-alvo: **12 a 15 minutos** de demonstração, precedidos de 5 minutos de contextualização. Ajuste conforme a banca.

---

## 1. Antes de começar (checklist de 5 minutos)

- [ ] Rodar `serve.cmd` e abrir <http://localhost:5500/> (necessário para demonstrar PWA).
- [ ] **Opcional, para a plateia participar:** rodar `rede.cmd` e abrir o deck pelo endereço de rede que ele mostra (`http://192.168.x.x:5500/apresentacao.html`). Assim o QR (tecla **Q**) já aponta para o celular das pessoas e não para o seu `localhost`.
- [ ] Abrir uma segunda aba com `tests.html`.
- [ ] **Perfil → Gerar dados de demonstração** (cria 8 semanas de histórico).
- [ ] Abrir o **Coach IA** uma vez e enviar "oi" (garante que a conversa inicia sem atraso).
- [ ] Verificar que o onboarding **não** aparece (perfil já configurado).
- [ ] **Testar o QR no seu celular** antes da banca: pressione **Q** no deck, escaneie e confirme que abre o app em "Modo demonstração".
- [ ] Zoom do navegador em 100%, janela maximizada.
- [ ] Silenciar notificações do sistema.
- [ ] Deixar o DevTools fechado (abrir só se a banca pedir).

> **Plano B:** se o servidor local falhar, abrir `index.html` direto. Tudo funciona, exceto instalar o PWA — nesse caso, mostre a captura em `docs/img/18-testes.png` e explique a exigência de `http(s)` para service workers. Se a rede do local bloquear a conexão entre aparelhos, mostre o modo plateia no seu próprio navegador (`index.html?demo=1`) e ofereça o link para quem quiser testar depois.

---

## 2. Abertura (2 min)

**Fala sugerida:**

> "Quem treina hoje usa três ou quatro apps diferentes: um para a ficha, um para a dieta, um para o esporte e nenhum para a motivação. O HeraFit nasceu dessa fragmentação: é uma aplicação web que integra treino de força, nutrição, esporte e competição em um único fluxo — com um Coach que responde usando os seus dados — e que funciona offline, sem cadastro e sem enviar nenhum dado do usuário para fora do dispositivo."

**Slide 1 — Problema e justificativa**

- Ferramentas fragmentadas → baixa adesão.
- Falta de retorno visível → abandono nos primeiros meses.
- Apps comerciais exigem conta, assinatura e conexão.

**Slide 2 — Objetivo**

> "Construir um artefato de software que una essas frentes, com regras de negócio explícitas, arquitetura em camadas e testes automatizados."

---

## 3. Demonstração guiada (10 min)

### 3.1 Início — a leitura do dia (1 min)

1. Abrir `#/dashboard`.
2. Apontar: **treino do dia**, **score 0–100**, **calorias e macros**, **água**, **peso com tendência**.

> "Em uma tela o usuário entende o que fazer hoje e como está o dia. O score combina treino, calorias, proteína, água e esporte — é um indicador de adesão, não de performance."

### 3.2 Treinos — da ficha ao resumo (3 min)

1. **Treinos → Iniciar treino** (ficha do dia).
2. Marcar 6–8 séries; mostrar o cronômetro, a barra de progresso e o **"Última vez: carga × reps"**.
3. Mostrar o botão de **descanso** entre séries.
4. Recarregar a página no meio da sessão → **a sessão continua**.
5. **Finalizar treino** → resumo com duração, séries, volume e exercícios.
6. Clicar **+2,5 kg nos completos** → voltar à ficha e mostrar que as cargas subiram.

> "A sobrecarga progressiva é aplicada só onde o usuário completou todas as séries — é uma regra de segurança, não um botão mágico."

7. **Biblioteca** → mostrar que **cada exercício tem a foto real do movimento** (supino, leg press, rosca…), com equipamento e nível.

8. **Gerar plano** → 4 dias / Emagrecer / Iniciante / Casa → mostrar a prévia ("4 fichas", divisão).

> "O gerador respeita o equipamento disponível: em casa ele não prescreve barra ou máquina."

### 3.3 Dietas — do alimento ao macro (2 min)

1. **Dietas → + em qualquer refeição**.
2. Buscar "frango" → selecionar → ajustar porção para 150 g.
3. Mostrar o recálculo de kcal/macros e o impacto na meta do dia.
4. Favoritar o alimento; trocar para a aba **Favoritos**.
5. Voltar e mostrar **Copiar ontem** e o controle de água (+250 ml).

> "O diário foi desenhado para três toques: buscar, ajustar, adicionar."

### 3.4 Esportes e quadras (1,5 min)

1. **Esportes → Registrar atividade** → Futebol, 60 min, intenso.
2. Mostrar o cálculo de kcal e o gráfico **Ritmo da semana**.
3. Rolar até **Quadras** → escolher Society → reservar 19:00 por 2 h.
4. Tentar reservar o mesmo horário → **conflito bloqueado**.
5. **Agenda** → mostrar a reserva integrada.

### 3.5 Liga (1 min)

1. **Liga** → ranking com posição do usuário destacada.
2. Alternar entre as competições (treinos, carga, hidratação).
3. Abrir **Nova competição** e mostrar os tipos disponíveis.

> "Como não há backend, os adversários são simulados por um modelo determinístico — o objetivo é validar a mecânica de ranking e a sensação de disputa."

### 3.6 Coach IA — a ajuda em um clique (1,5 min)

1. Clicar no botão flutuante **Coach IA** (canto inferior direito).
2. Mostrar as sugestões iniciais e perguntar: **"o que treino hoje?"**.
3. Apontar a resposta com a ficha do dia e os botões **Iniciar treino** / **Ver ficha**.
4. Perguntar **"quanto levantar no supino?"** → resposta com última carga, recorde estimado e sugestão de +2,5 kg.
5. Perguntar **"quanto falta de calorias?"** e **"tem quadra livre?"**.
6. Recarregar a página e mostrar que a conversa e os botões **continuam lá**.
7. (Opcional, se a internet colaborar) Trocar para **IA avançada**, colar a chave de teste e fazer uma pergunta aberta — mostre o streaming e a resposta com dados do histórico.

> "O Coach não é um chatbot genérico: no modo local, ele lê o histórico e responde com números do próprio usuário, sem rede. No modo avançado, o LLM recebe esse mesmo resumo e pode consultar exercícios e alimentos — e a chave é do usuário, não do app."

### 3.7 Progresso (1,5 min)

1. **Progresso → Treinos**: volume semanal e frequência.
2. **Corpo**: peso e medidas.
3. **Nutrição**: calorias e água.
4. Mostrar **recordes pessoais** (1RM estimado) e **conquistas**.
5. **Exportar CSV** → abrir no Excel.

### 3.8 Plataforma (1 min)

1. **Perfil → Instalar app (PWA)** (ou menu do navegador).
2. Instalar, abrir em janela própria.
3. Desligar o Wi-Fi / marcar *Offline* no DevTools → recarregar → **app abre**.
4. Mostrar **Exportar backup** (JSON) e o botão **Testes do sistema**.

### 3.9 A plateia entra junto (30 s)

1. Aperte **Q** no deck: aparece o QR da versão da plateia (`plateia.html`).
2. Peça para as pessoas escanearem — **não precisa instalar nada**.
3. Enquanto elas exploram, explique o que está acontecendo:
   > "Esse link abre uma versão separada do HeraFit: dados de exemplo, nada é salvo no aparelho de vocês e o meu histórico continua intacto. O Coach com IA também está liberado — a chave é nossa, fica no site e vocês não precisam configurar nada."
4. Se alguém perguntar se pode colocar a própria chave: não — nessa versão a credencial é gerenciada pela organização, por isso ela não aparece na tela.

> O QR é gerado no momento a partir do endereço usado para abrir o deck — não existe imagem "chumbada" com IP errado. Se estiver em `localhost`, o deck avisa que o código só funciona naquele computador. **Se você não estiver no seu PC**, extraia o `herafit-site.zip` no computador do local e rode `rede.cmd` (ou publique a pasta e use o link público).

---

## 4. Engenharia e qualidade (2 min)

**Slide 3 — Arquitetura**

- Diagrama de camadas (`docs/ARQUITETURA.md`).
- `data.js` (conteúdo) → `store.js` (domínio) → `views/` (apresentação).
- Sem framework, sem build, sem dependências.

**Slide 4 — Código: IA agêntica** (`js/ai.js` · `chat()`)

- Não é um prompt: é um laço. O app envia a conversa com **4 ferramentas** e lê a resposta em streaming.
- Quando o modelo pede uma ferramenta, o app executa no `Store` e devolve o resultado — até **3 rodadas**.
- A linha do `extra_content`: o Gemini 3 recusa a segunda rodada sem o `thought_signature`. Foi bug real, achado em teste.

**Slide 5 — Código: carga e recorde** (`js/store.js` · `exercisePR()`)

- Recorde por **e1RM (Epley)**: `peso × (1 + reps ÷ 30)` — compara 30 kg × 10 com 34 kg × 6 na mesma régua.
- Série completa em todas as séries → **+2,5 kg** na ficha seguinte.
- Regra determinística, coberta por teste; o Coach local usa o mesmo cálculo.

**Slide 6 — Testes**

- Abrir `tests.html`: **113 testes / 13 grupos**, todos verdes, em ~60 ms.
- Destacar: metabolismo, progressão, conflito de reserva, migração de dados.

**Slide 7 — Acessibilidade e PWA**

- Link de salto, foco visível, armadilha de foco em modais.
- Manifest, service worker, funcionamento offline.

---

## 5. Resultados e limitações (1 min)

**Fala sugerida:**

> "O resultado é um app com 11 telas, 58 exercícios, 77 alimentos, 8 modalidades, 4 quadras e 113 testes automatizados, construído sem nenhuma dependência externa. O Coach funciona offline por padrão e, quando o usuário conecta a própria chave, ganha respostas abertas com um LLM de verdade. As limitações são conscientes: não há backend, os rivais das ligas são simulados e as estimativas calóricas são referências, não prescrição."

**Trabalhos futuros:** backend com autenticação, ligas entre usuários reais, wearables, vídeos de execução e testes E2E.

---

## 6. Perguntas prováveis da banca

| Pergunta | Resposta curta |
| --- | --- |
| **Por que não usar React/Vue?** | O artefato precisa rodar sem instalação em qualquer máquina; scripts clássicos permitem abrir via `file://`. A separação em camadas garante a manutenibilidade que o framework daria. |
| **Onde os dados ficam armazenados?** | `localStorage`, chave `herafit.state.v1`, com backup JSON e exportação CSV. Nada trafega pela rede. |
| **Como garantem que as fórmulas estão corretas?** | Mifflin-St Jeor para TMB e Epley para 1RM, documentadas e cobertas por testes com valores conhecidos. |
| **O que acontece se o usuário trocar de celular?** | Exporta o backup JSON e importa no novo dispositivo. Sincronização automática exige backend — está nos trabalhos futuros. |
| **As competições são reais?** | Não. Os rivais são simulados deterministicamente para demonstrar ranking e progressão. Está declarado como limitação. |
| **A IA usa ChatGPT ou alguma API?** | São dois modos. No **local** (padrão), o Coach é um motor de regras que consulta o `Store` — offline e testável. No modo **avançado**, opcional, o app usa um LLM real via API com a **chave do próprio usuário** (Gemini, Groq, OpenRouter, OpenAI ou endpoint compatível), enviando apenas um resumo dos dados. |
| **Como o Coach evita respostas erradas?** | Ele só responde com dados que existem no estado do usuário; quando não entende, cai no fallback com exemplos válidos. Cada intenção tem testes automatizados. |
| **Como o app funciona offline?** | Service worker com cache de 59 arquivos; *network-first* para código e *cache-first* para imagens. |
| **Qual a cobertura de testes?** | 76 casos sobre o núcleo de regras. A camada visual é validada por roteiro manual documentado. |
| **E se o `localStorage` encher?** | `save()` falha de forma controlada; operações que dependem de escrita, como fotos, são revertidas com aviso. |
| **Como o gerador escolhe exercícios?** | Filtra por grupo muscular, nível e equipamento, distribui até 6 exercícios por ficha e só relaxa o nível quando não há opções suficientes, mantendo o equipamento. |

---

## 7. Encerramento (30 s)

> "O HeraFit mostra que é possível entregar um produto completo, com regras de negócio reais, acessibilidade, offline e testes, usando apenas a plataforma web — e mantendo o dado do usuário sob controle dele. Obrigado. Fico à disposição para perguntas."

---

## 8. Mapa slides × demonstração

O deck tem 31 slides; o **sumário** (`G`) é a lista autoritativa. Ordem e momento:

| # | Slide | Momento |
| --- | --- | --- |
| 1 | Capa | Abertura |
| 2 | Roteiro da apresentação (opcional) | Abertura |
| 3 | Problema | Abertura |
| 4 | Trabalhos relacionados (opcional) | Abertura |
| 5 | Objetivos | Abertura |
| 6 | Fundamentação teórica | Abertura |
| 7 | Metodologia | Abertura |
| 8 | Requisitos | Antes da demo |
| 9 | Arquitetura | Antes da demo |
| 10 | Modelo de dados (opcional) | Antes da demo |
| 11–15 | Demonstração: início, sessão, dietas, esportes, liga | Demo ao vivo |
| 16 | Coach IA | Após demo |
| 17 | **Código: IA agêntica** | Após demo |
| 18 | **Código: carga e recorde** | Após demo |
| 19 | Qualidade: testes | Após demo |
| 20 | Acessibilidade e PWA | Após demo |
| 21 | Resultados | Fechamento |
| 22 | Limitações e ameaças à validade | Fechamento |
| 23 | Trabalhos futuros | Fechamento |
| 24 | Conclusão | Fechamento |
| 25 | Referências | Perguntas |
| 26 | Encerramento | Perguntas |
| 27–31 | Backup B1–B5 (rastreabilidade, fórmulas, segurança, decisões, cronograma) | Sob demanda |

A tecla `T` alterna a **versão enxuta** (só o núcleo, sem opcionais e sem backup) — o rótulo do botão mostra a contagem atual.

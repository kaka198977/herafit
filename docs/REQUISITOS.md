# Requisitos — HeraFit

Documento de requisitos do Trabalho de Conclusão de Curso. Usa **MoSCoW** para priorização (`M` = essencial, `S` = importante, `C` = desejável) e registra o status de implementação.

---

## 1. Escopo

**Problema:** quem treina costuma usar ferramentas separadas para musculação, dieta e esporte, e perde a motivação quando os resultados não aparecem. Falta um lugar único que conecte treino, alimentação, atividade esportiva e progresso — com algum incentivo social.

**Solução:** aplicação web responsiva e instalável que reúne essas quatro frentes, calcula metas e indicadores automaticamente e transforma consistência em ranking.

### Personas

| Persona | Perfil | Necessidade principal |
| --- | --- | --- |
| **Gabriel, 28** | Treina 4× por semana, quer emagrecer | Saber o que treinar hoje e controlar calorias sem planilha |
| **Ana, 34** | Joga vôlei e faz musculação | Registrar esporte e reservar quadra no mesmo app |
| **Lucas, 21** | Iniciante, treina em casa | Receber um plano compatível com o equipamento que tem |
| **Banca avaliadora** | Professores | Ver requisitos, arquitetura, testes e um produto que funciona |

### Fora de escopo

- Autenticação, backend e sincronização entre dispositivos.
- Prescrição médica/nutricional individualizada.
- Multiplayer real nas competições (rivais são simulados).
- Pagamentos, integração com academias reais ou wearables.

---

## 2. Histórias de usuário

### US-01 — Primeiro acesso guiado
**Como** novo usuário, **quero** responder um questionário curto **para** que o app calcule minhas metas sem eu configurar nada.
**Aceite:** onboarding em 3 passos; validação de nome/idade/altura/peso; possibilidade de gerar plano ao final; opção de pular; ao concluir, `profile.onboarded = true`.

### US-02 — Metas nutricionais automáticas
**Como** usuário, **quero** ver calorias, proteína, carboidrato, gordura e água calculados **para** saber quanto comer.
**Aceite:** TMB/TDEE por Mifflin-St Jeor; ajuste por objetivo; metas recalculadas quando peso/idade/altura/objetivo mudam; opção de sobrescrever manualmente.

### US-03 — Registrar refeições rapidamente
**Como** usuário, **quero** buscar um alimento, ajustar a porção e adicionar a uma refeição **para** manter o diário em segundos.
**Aceite:** busca por nome; filtros por categoria; recálculo instantâneo de macros; favoritos e recentes; troca de refeição; impacto na meta do dia.

### US-04 — Controlar hidratação
**Como** usuário, **quero** somar copos de água **para** bater a meta diária.
**Aceite:** +250 ml / −250 ml; nunca negativo; indicador visual de progresso; entra no score diário.

### US-05 — Seguir uma ficha de treino
**Como** usuário, **quero** abrir a ficha do dia e marcar as séries concluídas **para** acompanhar a execução.
**Aceite:** exercícios com séries, repetições e carga; marcação por série; progresso e volume em tempo real; sessão preservada ao sair e voltar.

### US-06 — Receber um plano compatível com meu contexto
**Como** usuário, **quero** gerar fichas a partir de dias, objetivo, nível e equipamento **para** não precisar montar tudo manualmente.
**Aceite:** 1 a 6 dias; divisões coerentes; filtros de nível e equipamento; opção de substituir ou somar fichas; resultado com 4 a 6 exercícios por ficha.

### US-07 — Evoluir carga com segurança
**Como** usuário, **quero** ver minha última carga e aplicar progressão **para** evoluir sem adivinhar.
**Aceite:** "última vez" por exercício; resumo pós-treino; botão `+2,5 kg` aplicado apenas a exercícios com todas as séries concluídas; recordes por 1RM estimado.

### US-08 — Registrar atividade esportiva
**Como** usuário, **quero** registrar esporte com duração, intensidade e local **para** contabilizar o gasto calórico.
**Aceite:** modalidades com foto; cronômetro opcional; cálculo de kcal; campos condicionais (distância); RPE; resumo semanal.

### US-09 — Reservar quadra
**Como** usuário, **quero** ver quadras disponíveis e reservar horário **para** organizar meu jogo.
**Aceite:** lista com metadados; seleção de data/hora/duração; bloqueio de horário ocupado; reserva aparece na agenda.

### US-10 — Participar de competições
**Como** usuário, **quero** entrar em ligas e ver o ranking **para** comparar minha consistência.
**Aceite:** quatro tipos de competição; ranking ordenado com posição do usuário; progresso em relação à meta; criação de liga própria.

### US-11 — Visualizar evolução
**Como** usuário, **quero** gráficos de peso, volume, frequência e nutrição **para** enxergar tendência.
**Aceite:** abas Resumo/Corpo/Treinos/Nutrição; gráficos com estado vazio; listas de recordes; aderência semanal.

### US-12 — Registrar medidas e fotos
**Como** usuário, **quero** guardar medidas corporais e fotos **para** acompanhar mudanças além da balança.
**Aceite:** peito, cintura, quadril, braço e coxa por data; foto com data; remoção; dados apenas locais.

### US-13 — Exportar meus dados
**Como** usuário, **quero** exportar CSV e backup JSON **para** analisar fora do app e não perder histórico.
**Aceite:** CSV por tipo com `;` e BOM; JSON completo; importação validada; mensagens de sucesso/erro.

### US-14 — Usar sem internet
**Como** usuário, **quero** instalar o app e abrir offline **para** treinar em academia sem sinal.
**Aceite:** manifest válido; service worker com cache dos 59 arquivos; funcionamento offline após a primeira visita.

### US-15 — Navegar por teclado e leitor de tela
**Como** usuário com deficiência, **quero** navegar sem mouse **para** usar o app com autonomia.
**Aceite:** link de salto; foco visível; modais com armadilha e restauração de foco; `aria-current`; respeito a `prefers-reduced-motion`.

### US-16 — Demonstrar o sistema
**Como** avaliador, **quero** popular o app com dados realistas **para** ver as funcionalidades em uso.
**Aceite:** botão "Gerar dados de demonstração" cria ~8 semanas de treinos, refeições, esportes e pesagens sem duplicar dados existentes.

### US-17 — Verificar a qualidade
**Como** avaliador, **quero** executar os testes **para** confirmar o comportamento das regras.
**Aceite:** página `tests.html` com 92 testes, isolada dos dados reais, com resultado visual e tempo de execução.

### US-18 — Receber ajuda contextual
**Como** usuário, **quero** perguntar em linguagem natural o que fazer agora **para** decidir sem navegar por várias telas.
**Aceite:** o Coach responde com dados reais (treino do dia, calorias restantes, carga sugerida, ranking, quadra livre); oferece ações diretas (iniciar treino, abrir dietas); mantém histórico e funciona offline.

---

## 3. Requisitos funcionais

| ID | Requisito | Prioridade | Status |
| --- | --- | --- | --- |
| RF-01 | Cadastro de perfil com dados antropométricos | M | Implementado |
| RF-02 | Cálculo automático de TMB, TDEE e metas | M | Implementado |
| RF-03 | Sobrescrita manual de metas | C | Implementado |
| RF-04 | Catálogo de alimentos com macros por 100 g | M | Implementado |
| RF-05 | Diário alimentar por refeição com porção ajustável | M | Implementado |
| RF-06 | Favoritos, recentes e alimentos personalizados | S | Implementado |
| RF-07 | Controle de água diário | S | Implementado |
| RF-08 | Fichas de treino por dia da semana | M | Implementado |
| RF-09 | Sessão com marcação de séries, cronômetro e descanso | M | Implementado |
| RF-10 | Histórico de treinos com itens e volume | M | Implementado |
| RF-11 | Gerador de plano por dias/objetivo/nível/equipamento | S | Implementado |
| RF-12 | Sobrecarga progressiva com 1RM estimado | S | Implementado |
| RF-13 | Biblioteca de exercícios com foto do movimento, busca e filtros | M | Implementado |
| RF-14 | Registro de esportes com cálculo calórico | M | Implementado |
| RF-15 | Quadras com reserva e detecção de conflito | S | Implementado |
| RF-16 | Competições com ranking e metas | S | Implementado |
| RF-17 | Gráficos de evolução | S | Implementado |
| RF-18 | Medidas corporais e fotos | C | Implementado |
| RF-19 | Exportação CSV e backup/restauração JSON | S | Implementado |
| RF-20 | Onboarding no primeiro acesso | S | Implementado |
| RF-21 | Dados de demonstração | C | Implementado |
| RF-22 | Instalação PWA e modo offline | C | Implementado |
| RF-23 | Coach IA com respostas baseadas nos dados e ações diretas | S | Implementado |
| RF-24 | IA avançada opcional (LLM) com chave do usuário, streaming e ferramentas | S | Implementado |

---

## 4. Requisitos não funcionais

| ID | Requisito | Meta | Como foi atendido |
| --- | --- | --- | --- |
| RNF-01 | **Usabilidade** | Registrar refeição em ≤ 3 interações | seletor com busca, favoritos e recentes |
| RNF-02 | **Desempenho** | Primeira renderização < 1 s em máquina comum | sem framework, imagens locais, CSS único |
| RNF-03 | **Responsividade** | 320 px a 1920 px | breakpoints em 900/720/560 px, nav inferior no mobile |
| RNF-04 | **Acessibilidade** | WCAG 2.1 AA (referência) | foco, ARIA, contraste, redução de movimento |
| RNF-05 | **Privacidade** | Nenhum dado pessoal enviado a terceiros | persistência local; zero requisições em runtime |
| RNF-06 | **Portabilidade** | Rodar sem instalação em qualquer navegador moderno | scripts clássicos; suporte a `file://` |
| RNF-07 | **Manutenibilidade** | Separação clara de camadas | `data` / `store` / `views` / `charts` |
| RNF-08 | **Testabilidade** | Regras testáveis sem UI | `Store` isolado + chave de teste dedicada |
| RNF-09 | **Confiabilidade** | Sessão de treino não se perde | `activeSession` persistida |
| RNF-10 | **Offline** | App abre sem rede após primeira visita | service worker com cache dos assets |
| RNF-11 | **Internacionalização** | pt-BR | datas e números com `toLocaleString("pt-BR")` |
| RNF-12 | **Segurança** | Sem execução de conteúdo do usuário | `esc()` em todo texto dinâmico |
| RNF-13 | **Assistente offline** | Funciona sem rede e sem chave de API | modo local por padrão; o modo LLM é opcional e nunca substitui o offline |
| RNF-14 | **Identidade visual** | Cada exercício com foto real do movimento e cor por módulo | acervo em `assets/ex/` (`exphotos.js`) e variáveis CSS por rota |
| RNF-15 | **Chave do usuário (BYOK)** | Nenhuma credencial no código; chave restrita ao navegador | `localStorage["herafit.ai.v1"]`, mascarada na UI, apagável em “Desconectar” |
| RNF-16 | **Custo previsível** | O app funciona 100% sem gastar com IA | modo local é o padrão; o LLM só é chamado com configuração explícita |

---

## 5. Rastreabilidade

| Requisito | Implementação | Verificação |
| --- | --- | --- |
| RF-01, RF-02, RF-20 | `js/views/onboarding.js`, `js/views/perfil.js`, `Store.bmr/tdee/goals` | testes "Metabolismo e metas"; captura `01-onboarding.png` |
| RF-04–RF-07 | `js/views/dietas.js`, `Store.addFood/dayTotals/favorites` | testes "Dieta"; captura `07-dietas.png` |
| RF-08–RF-10, RF-13 | `js/views/treinos.js`, `sessao.js`, `biblioteca.js`, `js/exphotos.js`, `Store.startSession/finishSession` | testes "Treino e sessão" e "Fotos de exercício"; capturas `03`, `04`, `10` |
| RF-11 | `Store.generatePlan/applyGeneratedPlan`, `treinos.js` | testes "Gerador de plano"; captura `14-gerador.png` |
| RF-12 | `Store.e1rm/lastExercise/exercisePR/applyProgression` | testes de progressão; captura `16-resumo-treino-final.png` |
| RF-14, RF-15 | `js/views/esportes.js`, `Store.addSportLog/addBooking` | testes "Esportes e quadras"; captura `08-esportes.png` |
| RF-16 | `js/views/competicoes.js`, `Store.compLeaderboard` | testes "Competições"; captura `09-liga.png` |
| RF-17, RF-18 | `js/views/progresso.js`, `js/charts.js` | testes "Progresso"; capturas `05`, `06` |
| RF-19 | `Store.exportCSV/exportJSON/importJSON` | testes "Dados e exportação" |
| RF-21 | `Store.generateDemoData` | roteiro manual em `PLANO-DE-TESTES.md` |
| RF-23 | `js/coach.js`, `js/views/coach.js`, `Store.addCoachMessage` | testes "Coach IA"; capturas `19`, `20` |
| RF-24 | `js/ai.js`, `js/views/coach.js` (`ai-setup`, streaming), `Store` (source/model) | testes "IA avançada (LLM)"; validação de streaming e erros no navegador |
| RF-22 | `manifest.webmanifest`, `sw.js`, `serve.ps1` | checklist PWA em `PLANO-DE-TESTES.md` |
| RNF-04 | `styles/main.css`, `js/app.js` | checklist de acessibilidade |
| RNF-08 | `tests.html`, `js/tests.js` | execução da suíte |

---

## 6. Premissas e restrições

- O usuário tem um navegador moderno (Chrome, Edge, Firefox ou Safari recentes).
- O armazenamento local é suficiente para o volume de dados de um usuário individual.
- As informações nutricionais e metabólicas são estimativas educacionais.
- A apresentação ocorre em um notebook com servidor local (`serve.cmd`) para demonstrar o PWA.

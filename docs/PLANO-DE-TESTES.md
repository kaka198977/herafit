# Plano de testes — HeraFit

Estratégia de verificação e validação do HeraFit: o que é automatizado, o que depende de roteiro manual e como reproduzir cada verificação.

---

## 1. Estratégia

| Nível | Escopo | Ferramenta |
| --- | --- | --- |
| **Unitário / domínio** | Cálculos, regras de negócio, persistência, migrações | `tests.html` + `js/tests.js` (executado no navegador) |
| **Integração de tela** | Rotas, modais, fluxos completos com dados reais | roteiro manual guiado |
| **Sistema / plataforma** | PWA, offline, instalação, responsividade | checklist com servidor local |
| **Acessibilidade** | Teclado, foco, ARIA, contraste | checklist manual |

A opção por testes em navegador (em vez de Node + Jest) é coerente com a arquitetura: o `Store` depende de `localStorage` e dos catálogos globais, e o objetivo é que qualquer avaliador execute a suíte **sem instalar nada**.

---

## 2. Testes automatizados

**Como executar:** abra [`../tests.html`](../tests.html) (ou `http://localhost:5500/tests.html`).

- **111 casos**, 13 grupos, ~150 ms de execução.
- Chave de armazenamento isolada: `herafit.tests.v1` (não afeta `herafit.state.v1`).
- Cada caso roda após um `Store.reset()`, garantindo independência.
- Resultado disponível em tela, com falhas destacadas, e em `window.__TEST_RESULTS__`.

### 2.1 Cobertura por grupo

| Grupo | Casos | O que verifica |
| --- | ---: | --- |
| Utilidades de data | 6 | `dateKey`, `parseKey`, `addDays` (bissexto e virada de ano), `daysBetween`, `weekdayId`, unicidade de `uid` |
| Metabolismo e metas | 7 | TMB masculino/feminino, TDEE, metas em cut/bulk, override manual, IMC |
| Dieta | 10 | escala de macros por gramas, porção padrão, totais do dia, remoção, favoritos, `copyDay` com novos ids, `clearDay`, recentes, alimento personalizado, água |
| Treino e sessão | 10 | start/toggle/sessionStats, desmarcar série, `finishSession` com itens, sessão inexistente, 1RM, `lastExercise`, PR, progressão, entradas inválidas, `planFor` |
| Gerador de plano | 7 | 1–6 dias, 4–6 exercícios válidos, esquema por objetivo, filtro de nível, equipamento de casa, treino livre, substituir/anexar |
| Progresso | 12 | peso, substituição no mesmo dia, delta de 30 dias, medidas, streak (3 variações), treinos na semana, pontos, conquistas, score 100, score vazio |
| Competições | 7 | metadados por tipo, valor no período, volume/minutos/litros, ranking ordenado, criação com 6 rivais, entrar/sair, exclusão |
| Esportes e quadras | 7 | kcal por intensidade, comparação leve/intenso, limites de RPE e duração, resumo semanal, conflito de reserva, cancelamento, ordenação |
| Dados e exportação | 10 | CSV de treinos/refeições, escape de `;`, tipo inválido, JSON round-trip, import inválido, reset, persistência, migração da chave antiga, renomeação de competição |
| Coach IA | 16 | detecção de 13 intenções, treino do dia com ação, calorias, proteína, água, progressão de 2,5 kg, manutenção de carga, execução, substituição, plano, semana, evolução, liga, quadra, esporte e persistência da conversa |
| Fotos de exercício | 4 | cobertura dos 58 exercícios, unicidade dos arquivos, fallback por grupo muscular, créditos obrigatórios registrados |
| IA avançada (LLM) | 13 | provedores e endpoint, configuração obrigatória, modo local/IA, mascaramento da chave, retrato dos dados, prompt com regras de segurança, ferramentas (exercício, alimento, treino), esquema das ferramentas, sugestões de modelo por provedor, configuração travada da plateia |
| Fotos de alimentos | 4 | cobertura dos 77 alimentos, unicidade dos arquivos, `foodPhoto` com objeto/id e fallback nulo, base do seletor == base das fotos |
| **Total** | **113** | |

### 2.2 Exemplo de caso

```js
it("dailyScore chega a 100 com treino, dieta, proteína, água e esporte", () => {
  fresh();
  const g = Store.goals();
  pushHistory({ date: TODAY });
  Store.day(TODAY).meals.cafe.push({ id: "t1", name: "Teste", grams: 100, kcal: g.kcal, p: g.p, c: 0, f: 0 });
  Store.setWater(TODAY, g.water);
  Store.addSportLog({ sportId: "futebol", minutes: 45, intensity: "medio" });
  eq(Store.dailyScore(TODAY), 100);
});
```

### 2.3 Como adicionar um caso

1. Escolha o grupo (`describe`) adequado em `js/tests.js`.
2. Use `it("descrição no presente", () => { ... })` com `eq`, `ok` ou `near`.
3. Rode a página e confirme 100% verde antes de considerar a mudança concluída.

---

## 3. Roteiro manual — fluxos principais

Executar com dados de demonstração (**Perfil → Gerar dados de demonstração**).

| # | Cenário | Passos | Resultado esperado |
| --- | --- | --- | --- |
| 1 | Onboarding | Apagar tudo → recarregar | Modal de 3 passos; "Pular" fecha; "Concluir" salva perfil e metas |
| 2 | Dashboard | Abrir `#/dashboard` | Saudação com nome, treino do dia, score, macros e água coerentes |
| 3 | Sessão de treino | Treinos → Iniciar treino → marcar séries → Finalizar | Cronômetro corre; progresso persiste ao recarregar; resumo com volume e séries |
| 4 | Progressão | No resumo, clicar "+2,5 kg nos completos" | Apenas exercícios com todas as séries sobem 2,5 kg |
| 5 | Gerador | Treinos → Gerar plano → 4 dias / casa / iniciante | 4 fichas com 4–6 exercícios compatíveis com casa |
| 6 | Dieta | Dietas → adicionar alimento → ajustar para 150 g | Macros e "kcal restantes" recalculam; item aparece na refeição |
| 7 | Água | Dietas → +250 ml | Copos atualizam; score do dia sobe |
| 8 | Esporte | Esportes → Registrar atividade → 60 min intenso | Card de kcal coerente; gráfico da semana atualiza |
| 9 | Quadra | Esportes → Reservar → mesmo horário duas vezes | Segundo agendamento é recusado |
| 10 | Liga | Liga → trocar de competição | Ranking muda, sua posição destacada |
| 11 | Progresso | Progresso → abas Corpo/Treinos/Nutrição | Gráficos desenham; estado vazio correto sem dados |
| 12 | Exportação | Progresso → Exportar CSV → Treinos | Arquivo `.csv` baixa com cabeçalho e linhas |
| 13 | Backup | Perfil → Exportar backup → Apagar tudo → Importar | Dados retornam idênticos |
| 14 | Navegação | Percorrer as 10 rotas da sidebar e a barra inferior no mobile | Nenhum erro no console; `aria-current` na rota ativa |
| 15 | Coach IA | Abrir o Coach e perguntar "o que treino hoje?" | Resposta cita a ficha do dia, com botões "Iniciar treino" e "Ver ficha" |
| 16 | Coach IA — painel | Abrir o Coach e comparar os 4 cartões com as outras telas | Treinos da semana, kcal restantes, água e posição na liga batem com Treinos, Dietas e Liga |
| 17 | Coach IA — ação | Clicar em "Iniciar treino" na resposta | Abre a sessão do treino correto |
| 18 | Coach IA — persistência | Recarregar a página na conversa | Mensagens e botões continuam disponíveis |
| 19 | Coach IA — clique único | Trocar de modo e tocar em um cartão de partida | Uma única pergunta é registrada na conversa |
| 20 | Testes | Perfil → Testes do sistema | 113/113 verdes |

---

## 4. Checklist PWA

| Item | Como verificar | Esperado |
| --- | --- | --- |
| Manifest | DevTools → Application → Manifest | Nome, ícones 192/512, `standalone`, cores |
| Service worker | Application → Service Workers | `sw.js` ativo, cache `herafit-v17` com 198 entradas |
| Offline | DevTools → Network → Offline → recarregar | App abre com dados locais |
| Instalação | Perfil → Instalar app (PWA) | Prompt nativo ou instrução do navegador |
| Atualização | Alterar um `.js` e recarregar | Conteúdo novo é servido (network-first para código) |

---

## 5. Checklist de acessibilidade

- [x] Tab percorre sidebar → conteúdo → ações na ordem visual.
- [x] Link "Ir para o conteúdo" aparece ao focar com Tab.
- [x] Foco visível em todos os controles.
- [x] Modal prende o foco, fecha com `Esc` e devolve o foco ao gatilho.
- [x] `aria-current="page"` no item de navegação ativo.
- [x] Formulários com `label` associado.
- [x] Contraste mínimo 4,5:1 no texto principal.
- [x] `prefers-reduced-motion` desativa animações.
- [x] Nenhuma informação transmitida apenas por cor.

---

## 6. Matriz de navegadores

| Navegador | Versão testada | Resultado |
| --- | --- | --- |
| Chromium (motor do Edge/Chrome) | atual | OK — rotas, gráficos, PWA, testes |
| Edge | atual | OK — mesmo motor |
| Firefox | atual | Parcial — gráficos e app OK; instalação PWA indisponível |
| Safari / iOS | atual | Parcial — app OK; instalação via "Adicionar à Tela de Início" |

> A validação automatizada foi executada em Chromium. Os demais navegadores usam recursos padronizados (Canvas 2D, `localStorage`, `hashchange`), mas recomenda-se repetir o roteiro manual na máquina da apresentação.

---

## 7. Problemas conhecidos

| Item | Descrição | Impacto |
| --- | --- | --- |
| Rivais simulados | Ranking usa modelo determinístico, não usuários reais | Esperado no escopo |
| Cota do `localStorage` | Muitas fotos em base64 podem esgotar o espaço | `addPhoto` desfaz e avisa |
| Treino livre (peso corporal) | Alguns grupos têm poucos exercícios sem equipamento; o gerador sobe o nível quando necessário | Documentado no README |
| Sem cobertura de UI automatizada | Camada visual validada por roteiro manual | Evolução: Playwright |

---

## 8. Critérios de aceite da entrega

1. `tests.html` executa 113/113 sem falhas.
2. Nenhum erro no console ao percorrer todas as rotas em desktop e mobile.
3. Nenhuma imagem quebrada.
4. PWA instala e abre offline a partir do servidor local.
5. Backup exportado pode ser restaurado sem perda de dados.
6. Roteiro manual da seção 3 concluído sem desvios.

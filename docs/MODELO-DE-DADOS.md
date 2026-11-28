# Modelo de dados — HeraFit

Todo o estado da aplicação é um **único objeto JSON** serializado em `localStorage` sob a chave `herafit.state.v1`. Este documento descreve sua estrutura, as fórmulas aplicadas e as regras de migração.

---

## 1. Visão geral

```mermaid
erDiagram
    PROFILE ||--o{ WEIGHT_LOG : registra
    PROFILE ||--o{ MEASUREMENTS : registra
    PROFILE ||--o{ PHOTOS : registra
    WORKOUT ||--|{ WORKOUT_EXERCISE : contem
    WORKOUT ||--o{ HISTORY : gera
    HISTORY ||--|{ HISTORY_ITEM : detalha
    DAY ||--|{ MEAL_ENTRY : contem
    FOOD ||--o{ MEAL_ENTRY : referencia
    SPORT ||--o{ SPORT_LOG : registra
    COURT ||--o{ BOOKING : reserva
    COMPETITION ||--|{ RIVAL : ranqueia
```

O armazenamento é **desnormalizado de propósito**: nomes e macros são copiados para o registro no momento do uso (`mealEntry.name`, `history.name`). Isso preserva o histórico mesmo se o catálogo mudar e elimina *joins* em tempo de leitura.

---

## 2. Estrutura do estado

```json
{
  "version": 2,
  "profile": {
    "name": "Gabriel",
    "sex": "m",
    "age": 28,
    "heightCm": 175,
    "weightKg": 78,
    "goal": "cut",
    "activity": 1.375,
    "waterGoalMl": 3000,
    "autoGoals": true,
    "level": "iniciante",
    "equipment": "academia",
    "daysPerWeek": 3,
    "onboarded": true,
    "override": { "kcal": 2000, "p": 150, "c": 200, "f": 60 }
  },
  "workouts": [],
  "activeSession": null,
  "days": {},
  "weightLog": [],
  "measurements": [],
  "photos": [],
  "history": [],
  "customFoods": [],
  "favoriteFoods": [],
  "sportsLog": [],
  "bookings": [],
  "competitions": [],
  "coach": { "messages": [] }
}
```

### 2.1 `profile`

| Campo | Tipo | Descrição |
| --- | --- | --- |
| `name` | string | Nome exibido. |
| `sex` | `"m"` \| `"f"` | Usado no cálculo da TMB. |
| `age` | number | Anos. |
| `heightCm` | number | Altura em centímetros. |
| `weightKg` | number | Peso atual; atualizado por `addWeight`. |
| `goal` | `"cut"` \| `"maintain"` \| `"bulk"` | Objetivo nutricional. |
| `activity` | number | Fator de atividade (1,2 a 1,9). |
| `waterGoalMl` | number | Meta de água (informativa; o cálculo usa `goals().water`). |
| `autoGoals` | boolean | `false` ativa `override`. |
| `level` | `"iniciante"` \| `"intermediario"` \| `"avancado"` | Filtro do gerador. |
| `equipment` | `"academia"` \| `"casa"` \| `"livre"` | Equipamento disponível. |
| `daysPerWeek` | 1–6 | Divisão sugerida pelo gerador. |
| `onboarded` | boolean | Se `false`, o onboarding é exibido. |
| `override` | object | Metas manuais (`kcal`, `p`, `c`, `f`). |

### 2.2 `workouts` / `activeSession`

```json
{
  "id": "ficha-a",
  "name": "Ficha A · Peito, Ombro e Tríceps",
  "days": ["seg", "qui"],
  "createdAt": 1732500000000,
  "exercises": [
    { "exId": "supino-reto-barra", "sets": 4, "reps": 10, "weight": 30 }
  ]
}
```

`days` usa os identificadores `seg | ter | qua | qui | sex | sab | dom`.

```json
{ "workoutId": "ficha-a", "startedAt": 1732500000000, "checks": { "0-0": true, "0-1": true } }
```

`checks` indexa **exercício-série** (`"indiceDoExercicio-indiceDaSerie"`). A sessão sobrevive a recarregamentos, o que sustenta a promessa "pode sair e voltar".

### 2.3 `days` — diário alimentar

```json
{
  "2025-11-27": {
    "meals": {
      "cafe":   [{ "id": "l8x1", "foodId": "ovo", "name": "Ovo inteiro", "grams": 100, "kcal": 143, "p": 13, "c": 1.1, "f": 9.5 }],
      "almoco": [],
      "lanche": [],
      "janta":  []
    },
    "water": 2300
  }
}
```

| Campo | Descrição |
| --- | --- |
| `foodId` | Referência ao catálogo (`FOODS` ou `customFoods`). |
| `grams` | Porção registrada. |
| `kcal`, `p`, `c`, `f` | **Já calculados** para a porção (não por 100 g). |

### 2.4 `history`

```json
{
  "id": "h1",
  "date": "2025-11-27",
  "workoutId": "ficha-a",
  "name": "Ficha A · Peito, Ombro e Tríceps",
  "durationSec": 2640,
  "setsDone": 17,
  "volume": 4820,
  "items": [
    { "exId": "supino-reto-barra", "sets": 4, "reps": 10, "weight": 32.5, "doneSets": 4 }
  ],
  "at": 1732740000000
}
```

`items` é a base da sobrecarga progressiva: `doneSets >= sets` indica exercício concluído.

### 2.5 `sportsLog`

```json
{
  "id": "s1", "date": "2025-11-25", "sportId": "futebol",
  "minutes": 80, "intensity": "intenso", "kcal": 936,
  "place": "Arena Hera", "distanceKm": 0, "partners": 9, "rpe": 4, "notes": "Jogo completo"
}
```

### 2.6 `bookings`

```json
{ "id": "b1", "courtId": "q-society", "date": "2025-11-29", "time": "19:00", "hours": 2, "players": 10, "createdAt": 1732750000000 }
```

A chave lógica de unicidade é **(quadra, data, hora)**; `isSlotTaken` implementa a restrição e `addBooking` devolve `null` em conflito.

### 2.7 `competitions`

```json
{
  "id": "c-desafio",
  "title": "Desafio 30 Dias",
  "desc": "Quem somar mais treinos até o fim do período sobe no pódio da Liga.",
  "type": "workouts",
  "goal": 20,
  "start": "2025-11-19",
  "end": "2025-12-19",
  "joined": true,
  "createdAt": 1732000000000,
  "rivals": [
    { "id": "r-1", "name": "Ana Lima", "rate": 0.72, "offset": 1, "color": "#c9f538" }
  ]
}
```

`type` ∈ `workouts | volume | sports | water`. Os rivais são simulados por `rate` (valor por dia) e `offset` (vantagem inicial), o que torna o ranking estável entre recarregamentos.

### 2.8 `coach`

```json
{
  "messages": [
    { "id": "m1", "role": "user", "text": "quanto falta de calorias?", "at": 1732750000000 },
    {
      "id": "m2",
      "role": "coach",
      "text": "Faltam **1.032 kcal** para a meta…",
      "at": 1732750000500,
      "chips": ["O que comer agora?", "Quanto falta de proteína?"],
      "actions": [{ "label": "Registrar refeição", "route": "dietas" }]
    }
  ]
}
```

| Campo | Descrição |
| --- | --- |
| `role` | `"user"` ou `"coach"`. |
| `text` | Texto da mensagem (até 4.000 caracteres), com markdown simples. |
| `chips` | Sugestões exibidas abaixo da conversa (opcional, só em mensagens do coach). |
| `actions` | Botões de ação: `route` (navegar) ou `start` (iniciar sessão de treino). |

O histórico é limitado às **60 mensagens** mais recentes (`COACH_LIMIT`) para não crescer indefinidamente; `clearCoach()` zera a conversa sem afetar treinos, dietas ou ligas.

---

## 3. Fórmulas

### 3.1 Metabolismo

```
TMB (Mifflin-St Jeor)
  homens:   10 × peso + 6,25 × altura − 5 × idade + 5
  mulheres: 10 × peso + 6,25 × altura − 5 × idade − 161

TDEE = TMB × fator de atividade
```

### 3.2 Metas automáticas

```
kcal = TDEE × 0,85 (cut) | 1,00 (maintain) | 1,10 (bulk)
proteína = peso × 2,0 g (cut) | 1,6 g (maintain) | 1,8 g (bulk)
gordura  = 25% das kcal ÷ 9
carbo    = (kcal − proteína×4 − gordura×9) ÷ 4
água     = max(2000, arredondar(peso × 35 ml) para múltiplo de 250)
```

Se `autoGoals === false`, `override` substitui kcal e macros (água continua calculada).

### 3.3 Treino

```
1RM estimado (Epley) = carga × (1 + repetições ÷ 30)
volume da série      = carga × repetições
volume da sessão     = Σ volume das séries concluídas
```

### 3.4 Esporte

```
kcal = kpm × (peso ÷ 75) × minutos × fator
fator = 0,8 (leve) | 1,0 (médio) | 1,25 (intenso)
```

`kpm` é o custo por minuto da modalidade para um indivíduo de 75 kg (referência de domínio).

### 3.5 Score diário (0–100)

| Critério | Pontos |
| --- | --- |
| Treino registrado no dia | 30 |
| Calorias entre 85% e 110% da meta | 25 (ou 12 se ≥ 60%) |
| Proteína ≥ 90% da meta | 20 (ou 10 se ≥ 60%) |
| Água ≥ 80% da meta | 15 (ou 7 se ≥ 40%) |
| Esporte ≥ 30 min | 10 (ou 5 se > 0) |

### 3.6 Pontos Hera

```
pontos = treinos × 100 + minutos de esporte × 3 + dias com água ≥ 80% × 20 + streak × 15
```

### 3.7 Ligas

```
valor do rival = rate × dias decorridos + offset
valor do usuário = conforme o tipo, dentro de [start, end]
ranking = valores decrescentes; empate favorece o usuário
```

### 3.8 Conquistas

| ID | Critério |
| --- | --- |
| `first` | 1 treino concluído |
| `ten` | 10 treinos concluídos |
| `streak` | 7 dias consecutivos |
| `sports` | 300 minutos de esporte |
| `water` | 7 dias batendo 80% da meta de água |
| `volume` | 10.000 kg de volume acumulado |

---

## 4. Exportações

### CSV (separador `;`, UTF-8 com BOM)

| Tipo | Colunas |
| --- | --- |
| `treinos` | Data; Treino; Duracao (min); Series; Volume (kg) |
| `refeicoes` | Data; Refeicao; Alimento; Gramas; Kcal; Proteina (g); Carbo (g); Gordura (g) |
| `peso` | Data; Peso (kg) |
| `agua` | Data; Agua (ml) |
| `esportes` | Data; Esporte; Minutos; Kcal; Local; RPE |

Células com `;`, `,`, aspas ou quebra de linha são escapadas com aspas duplas.

### JSON (backup)

`exportJSON()` devolve o estado completo formatado; `importJSON()` valida a presença de `profile` e recarrega o estado. Arquivos inválidos são rejeitados com erro.

---

## 5. Migrações e compatibilidade

| Situação | Tratamento |
| --- | --- |
| Chave antiga `arenafit.state.v1` | copiada para `herafit.state.v1` na primeira carga |
| Campos ausentes | preenchidos a partir de `defaultState()` |
| Arrays inválidos/ausentes | reconstruídos vazios |
| Competição `"Rei do Volume"` | renomeada para `"Desafio de Carga"` |
| `competitions` vazio | recriado com as três ligas iniciais |
| `workouts` vazio | recriado com as fichas A/B/C |
| Objetos sem `rivals` | recebem array vazio |

**Versionamento:** `state.version` existe para evoluções estruturais futuras; migrações pontuais são aplicadas em `load()` e persistidas na sequência.

---

## 6. Limites e considerações

- **Cota do `localStorage`** (~5 MB por origem): fotos corporais em base64 são o maior risco. `addPhoto` desfaz a inclusão quando `save()` falha.
- **Escrita integral**: cada mutação serializa o estado completo. Simples e suficiente para o volume atual; um backend exigiria gravação incremental.
- **Dados sensíveis**: peso, medidas e fotos nunca saem do dispositivo — o modelo foi desenhado para privacidade por padrão.
- **Datas**: sempre `YYYY-MM-DD` no fuso local, comparáveis lexicograficamente.

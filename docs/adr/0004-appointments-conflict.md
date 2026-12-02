# ADR 0004 — Agendamento com múltiplos serviços e conflito no PostgreSQL

## Status

Aceito.

## Contexto

Um agendamento pode conter vários serviços executados sequencialmente pelo mesmo profissional. Reservas concorrentes não podem gerar conflito de horário.

## Decisão

- `appointments` guarda `starts_at`, `ends_at`, `professional_id`, `status` e totais.
- `appointment_items` guarda serviços do agendamento com snapshot de nome, duração, preço e comissão.
- `ends_at` é calculado pela soma das durações dos itens.
- Status ativos: `PENDING`, `CONFIRMED`, `IN_PROGRESS`.
- Criar constraint de exclusão no PostgreSQL:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE appointments
ADD CONSTRAINT appointments_no_overlap
EXCLUDE USING gist (
  professional_id WITH =,
  tstzrange(starts_at, ends_at, '[)') WITH &&
)
WHERE (status IN ('PENDING', 'CONFIRMED', 'IN_PROGRESS'));
```

- Serviço de criação usa transação e trata erro de exclusão como conflito de horário.

## Consequências

- Conflito é impedido mesmo com requisições simultâneas.
- Mudança de status para cancelado libera o horário.
- Reagendamento precisa atualizar `starts_at`/`ends_at` dentro de transação.

## Critérios de aceite

- Teste concorrente tenta criar dois agendamentos no mesmo horário/profissional; apenas um sucede.
- Agendamento cancelado não bloqueia novo horário.
- Serviços sequenciais geram `ends_at` correto.

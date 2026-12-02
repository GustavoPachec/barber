# Fase 0 — Fundação

Objetivo: preparar base técnica, schema e critérios de validação antes de portar o app para os módulos novos.

## Entregáveis

- [x] Stack Drizzle/Neon adicionada ao projeto.
- [x] Scripts de banco: `db:generate`, `db:migrate`, `db:push`, `db:studio`, `db:check`, `db:seed`.
- [x] Schema Drizzle multi-tenant em `src/lib/db/schema`.
- [x] Seed demo com duas organizações.
- [x] ADRs de auth, ORM, tenancy, agenda, WhatsApp/IA e UI.
- [x] `.env.example` atualizado.
- [x] Workflow de CI.
- [x] Migration inicial gerada (`drizzle/0000_marvelous_beyonder.sql`).
- [x] Migration customizada com constraint de exclusão criada (`drizzle/0001_appointment_no_overlap.sql`).
- [x] `npm run lint` verde.
- [x] `npm run typecheck` verde.
- [x] `npm run db:check` verde.
- [x] Migrations aplicadas em banco Neon de desenvolvimento.
- [x] Seed executado em banco Neon de desenvolvimento.
- [x] Isolamento multi-tenant validado com `npm run db:verify`.

## Critérios de aceite

- Duas organizações demo (`alpha`, `beta`) com dados isolados.
- Nenhuma tabela de negócio sem `organization_id`.
- `appointments` com constraint contra double-booking.
- `products.quantity` com check `>= 0`.
- `commission_entries` com snapshot da regra.
- `whatsapp_events` e `whatsapp_messages` com chaves de idempotência.
- `ai_memories` isolada por organização e cliente/usuário.
- CI executa lint, typecheck e validação de migrations.

## Bloqueios para Fase 1

- Definir `DATABASE_URL` do Neon.
- Aplicar migrations e seed.
- Confirmar abordagem de RLS com role de conexão.
- Remover NextAuth/Prisma apenas quando o novo fluxo de auth e data layer estiver pronto.

## Próxima fase

Fase 1 — Fundação técnica:

- mover app para `src/`;
- configurar Better Auth;
- implementar organizations, memberships, roles e permissions;
- montar shell do dashboard;
- portar página pública;
- iniciar testes de isolamento multi-tenant.

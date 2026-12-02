# Fase 1 — Fundação técnica

Objetivo: autenticação, multi-tenancy, RBAC, shell do dashboard e página pública usando Drizzle.

## Entregue

- [x] App movido de `app/` para `src/app/`.
- [x] Better Auth configurado em `/api/better-auth`.
- [x] Login por e-mail/senha e Google.
- [x] Tabelas `auth_users`, `auth_accounts`, `auth_sessions`, `auth_verifications`.
- [x] Seed com contas de senha (`demo1234`).
- [x] RBAC com `memberships`, `roles`, `permissions`, `role_permissions`.
- [x] Helpers de sessão, organização ativa e permissões.
- [x] Página `/sign-in`.
- [x] Onboarding `/onboarding` cria organização, roles padrão e membership OWNER.
- [x] Layout do dashboard em `src/app/(dashboard)`.
- [x] Dashboard com indicadores reais do Neon.
- [x] Placeholders dos módulos do painel.
- [x] Página pública `/agendar/[slug]` com Drizzle.
- [x] Script `npm run db:verify` de isolamento multi-tenant.
- [x] Migrations aplicadas no Neon.
- [x] Seed aplicado no Neon.
- [x] `npm run lint` verde.
- [x] `npm run typecheck` verde.
- [x] `npm run build` verde.

## Pendente

- [ ] Configurar redirect URI do Google: `http://localhost:3000/api/better-auth/callback/google`.
- [ ] Testar login Google em ambiente com credenciais válidas.
- [ ] Seletor de organização para usuários com múltiplos vínculos.
- [ ] Convite e gestão de membros.
- [ ] Aplicar RLS no Neon.
- [ ] Testes automatizados de RBAC e isolamento.
- [ ] Portar `bookings`, `barbershops` e fluxo de reserva legado para Drizzle.
- [ ] Remover NextAuth e Prisma após port completo.
- [ ] Implementar módulos reais de agenda, clientes, profissionais e serviços.

## Contas demo

- `owner@alpha.dev` / `demo1234`
- `admin@alpha.dev` / `demo1234`
- `barber@alpha.dev` / `demo1234`
- `owner@beta.dev` / `demo1234`

## Próxima fase

Fase 2 — Operacional:

- profissionais;
- serviços;
- clientes/CRM;
- agenda com múltiplos serviços;
- constraint anti-conflito já existente no banco;
- página pública com fluxo real de reserva.

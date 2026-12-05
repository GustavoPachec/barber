# FSW Barber

SaaS multi-tenant para gestão de barbearias: agenda, clientes, profissionais, serviços, agendamento público e futuro módulo financeiro.

O projeto usa Next.js 14 (App Router), TypeScript, PostgreSQL/Neon, Drizzle ORM, Better Auth, Tailwind CSS e shadcn/ui.

## Status

- Fase 0 — Fundação multi-tenant: concluída.
- Fase 1 — Autenticação, RBAC e dashboard: concluída.
- Fase 2 — Operacional (agenda, clientes, serviços, profissionais e reserva pública): concluída.
- Fase 3 — Financeiro: próxima fase.

Ver checklists em `docs/phase-0-checklist.md`, `docs/phase-1-checklist.md` e `docs/phase-2-checklist.md`.

## Funcionalidades

### Proprietário e equipe

- Cadastro de proprietário com nome, e-mail, senha e nome da barbearia.
- Criação da barbearia com slug público.
- Login por e-mail/senha ou Google.
- Painel isolado por organização em `/painel/[slug]`.
- Controle de acesso por papéis: `OWNER`, `ADMIN` e `BARBER`.
- Dashboard com indicadores operacionais.
- CRUD de serviços, profissionais e clientes.
- Horários de trabalho por profissional, com pausas e exceções.
- Agenda diária com múltiplos serviços por agendamento.
- Atendimento de balcão somente para o dia atual.
- Adição de serviços em agendamentos existentes do dia.
- Transições de status e histórico.
- Comissão gerada ao finalizar atendimento.
- Atualização de visitas, total gasto e última visita do cliente.

### Cliente da barbearia

- Página pública por barbearia em `/b/[slug]`.
- Cadastro de cliente vinculado à barbearia.
- Login por e-mail/senha, telefone/senha ou Google.
- Agendamento online com seleção de serviços, profissional, data e horário.
- Área do cliente com histórico em `/b/[slug]/agendamentos`.
- Agendamento público exige cliente autenticado e vinculado à barbearia.
- Cliente já existente por telefone é vinculado à nova conta.

### Ainda em estrutura inicial

As rotas abaixo existem, mas usam placeholder e serão implementadas nas próximas fases:

- `/painel/[slug]/financeiro`
- `/painel/[slug]/estoque`
- `/painel/[slug]/vendas`
- `/painel/[slug]/relatorios`
- `/painel/[slug]/conversas`
- `/painel/[slug]/assistente`

## Rotas principais

### Público e cliente

| Rota | Descrição |
| --- | --- |
| `/` | Redireciona para `/b/[slug]` da barbearia padrão |
| `/b/[slug]` | Home pública da barbearia e fluxo de agendamento |
| `/b/[slug]/cadastro` | Cadastro do cliente na barbearia |
| `/b/[slug]/entrar` | Login do cliente |
| `/b/[slug]/agendamentos` | Histórico do cliente |
| `/agendar/[slug]` | Redirecionamento legado para `/b/[slug]` |

### Proprietário

| Rota | Descrição |
| --- | --- |
| `/cadastro` | Criação da conta de proprietário |
| `/entrar` | Login do proprietário |
| `/criar-barbearia` | Criação da organização após o cadastro |
| `/painel` | Seleção de barbearia ou redirecionamento |
| `/painel/[slug]` | Redireciona para o dashboard da organização |
| `/painel/[slug]/dashboard` | Dashboard |
| `/painel/[slug]/agenda` | Agenda diária |
| `/painel/[slug]/agenda/balcao` | Atendimento de balcão |
| `/painel/[slug]/agenda/[id]` | Detalhe do agendamento |
| `/painel/[slug]/clientes` | Clientes |
| `/painel/[slug]/clientes/new` | Novo cliente |
| `/painel/[slug]/clientes/[id]` | Detalhe do cliente |
| `/painel/[slug]/profissionais` | Profissionais |
| `/painel/[slug]/profissionais/new` | Novo profissional |
| `/painel/[slug]/profissionais/[id]` | Detalhe do profissional |
| `/painel/[slug]/servicos` | Serviços |
| `/painel/[slug]/servicos/new` | Novo serviço |
| `/painel/[slug]/servicos/[id]` | Detalhe do serviço |

### Redirecionamentos legados

- `/sign-in` → `/entrar`
- `/onboarding` → `/criar-barbearia`

## Stack

- Next.js 14 com App Router
- React 18
- TypeScript
- PostgreSQL (Neon)
- Drizzle ORM
- Better Auth
- Zod
- Tailwind CSS
- shadcn/ui
- date-fns
- Lucide Icons

## Pré-requisitos

- Node.js 26+
- npm
- Banco PostgreSQL acessível (Neon ou local)
- Extensão PostgreSQL `btree_gist` para a constraint de conflito de agenda

## Configuração

1. Instale as dependências:

```bash
npm install
```

2. Crie o arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

3. Preencha as variáveis obrigatórias:

```env
DATABASE_URL=postgres://usuario:senha@host/banco
BETTER_AUTH_SECRET=uma-chave-segura
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_APP_URL=http://localhost:3000
DEFAULT_ORGANIZATION_SLUG=alpha
```

Gere um segredo com:

```bash
openssl rand -base64 32
```

4. Variáveis opcionais:

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
EVOLUTION_API_URL=
EVOLUTION_API_KEY=
EVOLUTION_WEBHOOK_SECRET=
OPENAI_API_KEY=
AI_MODEL=gpt-4o-mini
REDIS_URL=
NEXT_AUTH_SECRET=
```

O login com Google só funciona quando `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` estão configurados.

## Banco de dados

Aplique as migrations:

```bash
npm run db:migrate
```

Popule o banco com dados de demonstração:

```bash
npm run db:seed
```

O seed cria duas organizações:

- `alpha`
- `beta`

Contas demo, senha `demo1234`:

- `owner@alpha.dev`
- `admin@alpha.dev`
- `barber@alpha.dev`
- `owner@beta.dev`
- `admin@beta.dev`
- `barber@beta.dev`

Valide o isolamento multi-tenant:

```bash
npm run db:verify
```

Valide a constraint de conflito de agenda:

```bash
npm run db:test-booking
```

A constraint usa `btree_gist` e impede dois agendamentos ativos no mesmo profissional com intervalo sobreposto.

## Rodando o projeto

Desenvolvimento:

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

Build de produção:

```bash
npm run build
npm start
```

## Scripts

| Script | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Gera o build de produção |
| `npm start` | Inicia o build de produção |
| `npm run lint` | Executa o ESLint |
| `npm run typecheck` | Executa o TypeScript sem emitir arquivos |
| `npm run db:generate` | Gera migration Drizzle a partir do schema |
| `npm run db:migrate` | Aplica migrations pendentes |
| `npm run db:push` | Sincroniza schema diretamente (uso experimental) |
| `npm run db:seed` | Popula o banco com dados demo |
| `npm run db:verify` | Valida isolamento multi-tenant |
| `npm run db:test-booking` | Testa conflito concorrente de agenda |
| `npm run db:studio` | Abre o Drizzle Studio |
| `npm run db:check` | Verifica o histórico de migrations |

## Autenticação e multi-tenancy

- Better Auth fica em `/api/better-auth`.
- Proprietários usam sessão Better Auth + `memberships`.
- Clientes usam a mesma autenticação, mas são vinculados por `clients.auth_user_id`.
- Um usuário pode ser cliente de mais de uma barbearia.
- O login por telefone usa o plugin `username` do Better Auth.
- O painel usa `/painel/[slug]` e valida se o usuário tem membership na organização.
- A organização ativa do painel é mantida no cookie `barber_active_org`.
- A home `/` usa `DEFAULT_ORGANIZATION_SLUG`; sem essa variável, usa a primeira organização não removida.

## Estrutura do projeto

```text
src/
  app/
    (auth)/                 # cadastro, login e criação de barbearia
    b/[slug]/               # área pública e cliente
    painel/[slug]/          # painel do proprietário
    api/better-auth/        # rotas do Better Auth
    api/auth/               # NextAuth legado
  components/
    auth/
    booking/
    clients/
    dashboard/
  lib/
    auth/
    db/
    permissions/
  modules/
    appointments/
    clients/
    organizations/
    professionals/
    services/
drizzle/                    # migrations e metadata
docs/                       # checklists de fases e ADRs
```

## Legado

Ainda existem partes do projeto tutorial original:

- Páginas `/barbershops` e `/bookings`.
- NextAuth em `/api/auth/[...nextauth]`.
- Schema Prisma.
- UI antiga em `src/app/_components`.

Essas partes serão removidas ou migradas gradualmente. O fluxo principal atual é Better Auth + Drizzle.

## Próxima fase

Fase 3 — Financeiro:

- pagamentos parciais e múltiplos;
- receitas e despesas;
- contas a pagar e receber;
- caixa e fechamento;
- relatórios e indicadores financeiros.

## Limitações conhecidas

- RLS no PostgreSQL ainda não está implementado; o isolamento é garantido na camada de aplicação.
- Cobertura de testes E2E ainda é manual.
- Timezone por organização ainda não está configurado.
- Rate limit e proteção anti-spam na reserva pública estão pendentes.
- Notificações de confirmação e lembrete estão pendentes.

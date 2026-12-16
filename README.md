# FSW Barber

Aplicação multi-tenant para barbearias: cada dono cadastra sua barbearia (com slug, identidade visual e dados de contato), gerencia a operação e recebe uma página pública de agendamento.

O projeto usa Next.js 14 (App Router), TypeScript, PostgreSQL/Neon, Drizzle ORM, Better Auth, Tailwind CSS e shadcn/ui.

## Status

Fluxo principal: o dono cria a conta, cadastra a barbearia e passa a gerenciar o painel. Cada barbearia tem página pública própria em `/barbearia/[slug]`.

Ver checklists em `docs/phase-0-checklist.md`, `docs/phase-1-checklist.md` e `docs/phase-2-checklist.md`.

## Funcionalidades

### Onboarding do dono

- Cadastro de conta em `/cadastro` e login em `/entrar`.
- Após o primeiro acesso, cadastro da barbearia em `/criar-barbearia` com nome, slug, foto/logo, telefone, e-mail, endereço e escolha de um dos 3 temas.
- Em `/painel/[slug]/configuracoes`, o dono pode editar os dados e trocar o tema.
- O dono vira `OWNER` da organização e acessa o painel pelo slug.
- Pode ter acesso a mais de uma barbearia (seleção em `/painel`).

### Administrador e equipe

- Login por e-mail/senha e painel por barbearia em `/painel/[slug]`.
- Controle de acesso por papéis: `OWNER`, `ADMIN` e `BARBER`.
- Dashboard com indicadores operacionais e link público de agendamento para compartilhar.
- CRUD de serviços, profissionais e clientes.
- Horários de trabalho por profissional, com pausas e exceções.
- Agenda diária com múltiplos serviços por agendamento.
- Atendimento de balcão somente para o dia atual.
- Adição de serviços em agendamentos existentes do dia.
- Transições de status e histórico.
- Comissão gerada ao finalizar atendimento.
- Atualização de visitas, total gasto e última visita do cliente.

### Cliente da barbearia

- Página pública por barbearia em `/barbearia/[slug]`, com apresentação, serviços, profissionais e agendamento.
- Agendamento online sem cadastro: o cliente informa apenas nome e WhatsApp.
- Cliente já existente por telefone é reaproveitado automaticamente.
- Login opcional do cliente por e-mail ou telefone (com senha) e Google.
- Área do cliente com histórico em `/barbearia/[slug]/agendamentos`.
- Cliente que optar por criar conta é vinculado ao cadastro feito pelo telefone.

### Escopo atual

A aplicação está focada no fluxo de barbearia: perfil de proprietário/admin, gestão de serviços, profissionais e clientes, e agendamento online pelo cliente. Os módulos de financeiro, estoque, vendas, relatórios, conversas e assistente foram removidos da navegação e das rotas para simplificar e manter a aplicação funcional.

> As tabelas correspondentes permanecem no schema do banco, mas não são usadas pela interface. O tema da barbearia usa `primary_color`, `secondary_color` e `accent_color` em `organizations` (migration `0003`) e há 3 presets em `src/lib/theme.ts`.

## Rotas principais

### Público, dono e cliente

| Rota                                   | Descrição                                                |
| -------------------------------------- | -------------------------------------------------------- |
| `/`                                    | Landing com cadastro/login do dono                       |
| `/cadastro`                            | Cadastro da conta do dono                                |
| `/entrar`                              | Login do dono/admin                                      |
| `/criar-barbearia`                     | Cadastro da barbearia (dados, foto, endereço e tema)    |
| `/barbearia/[slug]`                    | Página pública da barbearia e agendamento                |
| `/barbearia/[slug]/entrar`             | Login do cliente                                         |
| `/barbearia/[slug]/cadastro`           | Cadastro do cliente                                      |
| `/barbearia/[slug]/agendamentos`       | Histórico do cliente                                     |

### Painel (admin)

| Rota                                         | Descrição                    |
| -------------------------------------------- | ---------------------------- |
| `/painel`                                    | Seleção de barbearia         |
| `/painel/[slug]/dashboard`                   | Dashboard                    |
| `/painel/[slug]/configuracoes`               | Dados da barbearia e tema    |
| `/painel/[slug]/agenda`                      | Agenda diária                |
| `/painel/[slug]/agenda/balcao`               | Atendimento de balcão        |
| `/painel/[slug]/agenda/[id]`                 | Detalhe do agendamento       |
| `/painel/[slug]/clientes`                    | Clientes                     |
| `/painel/[slug]/clientes/new`                | Novo cliente                 |
| `/painel/[slug]/clientes/[id]`               | Detalhe do cliente           |
| `/painel/[slug]/profissionais`               | Profissionais                |
| `/painel/[slug]/profissionais/new`           | Novo profissional            |
| `/painel/[slug]/profissionais/[id]`          | Detalhe do profissional      |
| `/painel/[slug]/servicos`                    | Serviços                     |
| `/painel/[slug]/servicos/new`                | Novo serviço                 |
| `/painel/[slug]/servicos/[id]`               | Detalhe do serviço           |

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

Opcionalmente, popule o banco com dados de demonstração:

```bash
npm run db:seed
```

O seed cria uma barbearia demo (em produção os donos se cadastram pela interface):

- `alpha` (`Barbearia Alpha`)

Contas demo, senha `demo1234`:

- `owner@alpha.dev`
- `admin@alpha.dev`
- `barber@alpha.dev`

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

| Script                    | Descrição                                        |
| ------------------------- | ------------------------------------------------ |
| `npm run dev`             | Inicia o servidor de desenvolvimento             |
| `npm run build`           | Gera o build de produção                         |
| `npm start`               | Inicia o build de produção                       |
| `npm run lint`            | Executa o ESLint                                 |
| `npm run typecheck`       | Executa o TypeScript sem emitir arquivos         |
| `npm run db:generate`     | Gera migration Drizzle a partir do schema        |
| `npm run db:migrate`      | Aplica migrations pendentes                      |
| `npm run db:push`         | Sincroniza schema diretamente (uso experimental) |
| `npm run db:seed`         | Popula o banco com dados demo                    |
| `npm run db:verify`       | Valida isolamento multi-tenant                   |
| `npm run db:test-booking` | Testa conflito concorrente de agenda             |
| `npm run db:studio`       | Abre o Drizzle Studio                            |
| `npm run db:check`        | Verifica o histórico de migrations               |

## Autenticação e multi-tenancy

- Better Auth fica em `/api/better-auth`.
- Donos/admins usam sessão Better Auth + `memberships` (filtrados pelo slug do painel).
- Clientes usam a mesma autenticação, mas são vinculados por `clients.auth_user_id`.
- O login por telefone usa o plugin `username` do Better Auth.
- Dono entra em `/entrar`; cliente entra em `/barbearia/[slug]/entrar` (e-mail ou telefone).
- A barbearia ativa do painel é mantida no cookie `barber_active_org` via middleware.
- A landing `/` apresenta o cadastro/login do dono. A página pública de cada barbearia fica em `/barbearia/[slug]`.
- O tema escolhido (`primary_color`, `secondary_color`, `accent_color`) é aplicado no painel e na página pública.

## Estrutura do projeto

```text
src/
  app/
    (auth)/                 # login/cadastro do dono e onboarding
    barbearia/[slug]/       # página pública e área do cliente
    painel/[slug]/          # painel do administrador
    painel/                 # seleção de barbearia
    api/better-auth/        # rotas do Better Auth
  components/
    auth/
    booking/
    clients/
    dashboard/
  lib/
    auth/
    db/
    permissions/
    theme.ts                # paleta por barbearia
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

O fluxo principal atual é Better Auth + Drizzle. As rotas e a UI do tutorial original (`/barbershops`, `/bookings`, `/agendar`, `/api/auth/[...nextauth]`, componentes antigos em `src/app/_components`) foram removidas para simplificar a aplicação.

## Próxima fase

Evolução do fluxo de barbearia:

- refinamento da experiência de agendamento público;
- notificações de confirmação e lembrete;
- melhorias de UI/UX com shadcn/ui.

Os módulos de financeiro, estoque, vendas, relatórios, conversas e assistente ficam pausados e podem retornar em fase futura.

## Limitações conhecidas

- RLS no PostgreSQL ainda não está implementado; o isolamento é garantido na camada de aplicação.
- Cobertura de testes E2E ainda é manual.
- Timezone por barbearia ainda não está configurado.
- Rate limit e proteção anti-spam na reserva pública estão pendentes.
- Notificações de confirmação e lembrete estão pendentes.

# FSW Barber

Aplicação single-tenant para uma barbearia específica: agenda, clientes, profissionais, serviços e agendamento público.

O projeto usa Next.js 14 (App Router), TypeScript, PostgreSQL/Neon, Drizzle ORM, Better Auth, Tailwind CSS e shadcn/ui.

## Status

Aplicação operando em modo single-tenant (uma única barbearia). O modelo de dados mantém a tabela de organização, mas a interface e as rotas não expõem mais o slug/multi-tenancy.

Ver checklists em `docs/phase-0-checklist.md`, `docs/phase-1-checklist.md` e `docs/phase-2-checklist.md`.

## Funcionalidades

### Administrador e equipe

- Conta de administrador criada pelo seed e login por e-mail/senha.
- Painel único em `/painel`.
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

- Página pública única em `/` com apresentação da barbearia, serviços, profissionais e fluxo de agendamento.
- Agendamento online sem cadastro: o cliente informa apenas nome e WhatsApp.
- Cliente já existente por telefone é reaproveitado automaticamente.
- Login opcional do cliente por e-mail ou número de telefone (com senha) e Google.
- Área do cliente com histórico em `/agendamentos`.
- Cliente que optar por criar conta é vinculado ao cadastro feito pelo telefone.

### Escopo atual

A aplicação está focada no fluxo de barbearia: perfil de proprietário/admin, gestão de serviços, profissionais e clientes, e agendamento online pelo cliente. Os módulos de financeiro, estoque, vendas, relatórios, conversas e assistente foram removidos da navegação e das rotas para simplificar e manter a aplicação funcional.

> As tabelas correspondentes permanecem no schema do banco (sem novas migrations), mas não são mais usadas pela interface. Podem ser reintroduzidas futuramente.

## Rotas principais

### Público e cliente

| Rota                   | Descrição                                                                 |
| ---------------------- | ------------------------------------------------------------------------- |
| `/`                    | Apresentação da barbearia, serviços, profissionais e agendamento online    |
| `/entrar`              | Login do cliente (e-mail ou telefone com senha)                            |
| `/entrar?tipo=admin`   | Login do administrador/dono da barbearia                                   |
| `/cadastro`            | Cadastro de cliente                                                        |
| `/agendamentos`        | Histórico de agendamentos do cliente                                        |

### Painel (admin)

| Rota                                | Descrição                    |
| ----------------------------------- | ---------------------------- |
| `/painel`                           | Dashboard                    |
| `/painel/agenda`                    | Agenda diária                |
| `/painel/agenda/balcao`             | Atendimento de balcão        |
| `/painel/agenda/[id]`               | Detalhe do agendamento       |
| `/painel/clientes`                  | Clientes                     |
| `/painel/clientes/new`              | Novo cliente                 |
| `/painel/clientes/[id]`             | Detalhe do cliente           |
| `/painel/profissionais`             | Profissionais                |
| `/painel/profissionais/new`         | Novo profissional            |
| `/painel/profissionais/[id]`        | Detalhe do profissional      |
| `/painel/servicos`                  | Serviços                     |
| `/painel/servicos/new`              | Novo serviço                 |
| `/painel/servicos/[id]`             | Detalhe do serviço           |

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

O seed cria uma barbearia demo:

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

## Autenticação e single-tenancy

- Better Auth fica em `/api/better-auth`.
- Administradores usam sessão Better Auth + `memberships`.
- Clientes usam a mesma autenticação, mas são vinculados por `clients.auth_user_id`.
- O login por telefone usa o plugin `username` do Better Auth.
- Login unificado em `/entrar`; cliente entra com e-mail ou telefone, admin usa `/entrar?tipo=admin`. O destino é decidido por papel (admin → `/painel`, cliente → `/agendamentos`).
- O painel em `/painel` usa a barbearia padrão (`DEFAULT_ORGANIZATION_SLUG` ou a primeira organização não removida).
- A home `/` é a própria página pública de agendamento da barbearia padrão.

## Estrutura do projeto

```text
src/
  app/
    (auth)/                 # login e cadastro de cliente
    agendamentos/           # área do cliente
    painel/                 # painel do administrador
    api/better-auth/        # rotas do Better Auth
  components/
    booking/
    clients/
    dashboard/
  lib/
    auth/
    db/
    permissions/
  modules/
    appointments/
    auth/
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

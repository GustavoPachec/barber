# FSW Barber

Aplicação multi-tenant para barbearias: cada dono cadastra sua barbearia, define identidade visual e gerencia operação em um painel próprio. Cada barbearia recebe uma página pública de agendamento.

Stack: Next.js 14 (App Router), TypeScript, PostgreSQL/Neon, Drizzle ORM, Better Auth, Tailwind CSS e shadcn/ui.

## O que a aplicação faz

- **Dono da barbearia**: cria conta, cadastra a barbearia (nome, slug, logo, contato, endereço, tema) e gerencia painel.
- **Equipe (OWNER/ADMIN/BARBER)**: acessa dashboard, agenda, clientes, profissionais e serviços conforme permissão.
- **Cliente**: agenda pelo link público da barbearia (sem cadastro obrigatório) e pode criar conta para ver histórico.
- **Multi-tenant**: dados isolados por barbearia; um dono pode ter acesso a mais de uma barbearia.
- **Tema por barbearia**: 3 presets (`violet`, `ocean`, `rose`) aplicados no painel e na página pública.
- **UX**: toasts de feedback (Sonner) e diálogos de confirmação para sair/excluir/desativar.

## Rotas da aplicação (acesso rápido)

### Públicas / dono

| Rota | O que é | Quem acessa |
| --- | --- | --- |
| `/` | Landing com apresentação e entrada para dono | Público |
| `/cadastro` | Cadastro da conta do proprietário | Público (não logado) |
| `/entrar` | Login do dono/admin | Público (não logado) |
| `/criar-barbearia` | Formulário de cadastro da barbearia (dados + tema) | Dono logado sem barbearia vinculada |
| `/painel` | Seleciona a barbearia ou redireciona para o painel | Dono/admin logado |

### Painel da barbearia (gestão)

Base: `/painel/[slug]` (somente membros da barbearia; permissões variam por papel).

| Rota | O que é | Quem acessa |
| --- | --- | --- |
| `/painel/[slug]` | Redireciona para o dashboard | Membro da barbearia |
| `/painel/[slug]/dashboard` | Visão geral, métricas e link público de agendamento | Membro com permissão de dashboard |
| `/painel/[slug]/configuracoes` | Dados da barbearia e tema visual | Membro com `settings:write` (dono/admin) |
| `/painel/[slug]/agenda` | Agenda diária e navegação por data | Membro com acesso à agenda |
| `/painel/[slug]/agenda/balcao` | Registrar atendimento de balcão (dia atual) | Membro com `agenda:write` |
| `/painel/[slug]/agenda/[id]` | Detalhe do agendamento, status e adicionar serviços | Membro com `agenda:write` |
| `/painel/[slug]/clientes` | Lista/busca de clientes | Membro com acesso a clientes |
| `/painel/[slug]/clientes/new` | Cadastrar cliente | Membro com `clients:write` |
| `/painel/[slug]/clientes/[id]` | Editar cliente, histórico e excluir | Membro com `clients:write` |
| `/painel/[slug]/profissionais` | Lista de profissionais | Membro com acesso a profissionais |
| `/painel/[slug]/profissionais/new` | Cadastrar profissional | Membro com `professionals:write` |
| `/painel/[slug]/profissionais/[id]` | Editar profissional, horários e desativar | Membro com `professionals:write` |
| `/painel/[slug]/servicos` | Lista de serviços | Membro com acesso a serviços |
| `/painel/[slug]/servicos/new` | Cadastrar serviço | Membro com `services:write` |
| `/painel/[slug]/servicos/[id]` | Editar/excluir serviço | Membro com `services:write` |

### Página pública e cliente

Base: `/barbearia/[slug]` (slug da barbearia).

| Rota | O que é | Quem acessa |
| --- | --- | --- |
| `/barbearia/[slug]` | Página pública: serviços, equipe e agendamento online | Público (clientes da barbearia) |
| `/barbearia/[slug]/entrar` | Login do cliente (e-mail/telefone/senha ou Google) | Cliente da barbearia |
| `/barbearia/[slug]/cadastro` | Cadastro/completar perfil de cliente | Cliente da barbearia |
| `/barbearia/[slug]/agendamentos` | Histórico de agendamentos do cliente | Cliente logado e vinculado à barbearia |

### Sistema

| Rota | O que é | Quem acessa |
| --- | --- | --- |
| `/api/better-auth/[...all]` | Endpoints de autenticação Better Auth | Sistema / fluxo de auth |

## Como o acesso funciona

- **Dono/admin**: autentica pelo Better Auth (`/entrar`) e acessa `/painel/[slug]` se tiver membership ativa na barbearia.
- **Papéis**: `OWNER`, `ADMIN`, `BARBER` (permissões por módulo).
- **Cliente**: autentica na área da barbearia (`/barbearia/[slug]/entrar`) e fica vinculado por `clients.auth_user_id`.
- **Agendamento público**: não exige conta; cliente informa nome e WhatsApp.
- **Contexto da barbearia**: middleware mantém cookie `barber_active_org` ao navegar no painel.

## Pré-requisitos

- Node.js 26+
- npm
- PostgreSQL (Neon ou local)

## Configuração

1. Instale dependências:

```bash
npm install
```

2. Crie o `.env` (ou `.env.local`) a partir do exemplo:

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

Gerar segredo:

```bash
openssl rand -base64 32
```

4. Opcionais (Google login, WhatsApp/Evolution, IA, Redis):

```env
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
EVOLUTION_API_URL=
EVOLUTION_API_KEY=
EVOLUTION_WEBHOOK_SECRET=
OPENAI_API_KEY=
AI_MODEL=gpt-4o-mini
REDIS_URL=
```

## Banco de dados

Aplicar migrations:

```bash
npm run db:migrate
```

Seed demo (opcional):

```bash
npm run db:seed
```

Contas demo (senha `demo1234`): `owner@alpha.dev`, `admin@alpha.dev`, `barber@alpha.dev` (barbearia `alpha`).

Validações:

```bash
npm run db:verify
npm run db:test-booking
```

## Executar

Desenvolvimento:

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

Produção:

```bash
npm run build
npm start
```

## Scripts

| Script | Descrição |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm start` | Inicia build de produção |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm run db:generate` | Gera migration Drizzle |
| `npm run db:migrate` | Aplica migrations |
| `npm run db:push` | Sincroniza schema (uso cuidadoso) |
| `npm run db:seed` | Dados demo |
| `npm run db:verify` | Verifica isolamento multi-tenant |
| `npm run db:test-booking` | Testa conflito de agenda |
| `npm run db:studio` | Drizzle Studio |
| `npm run db:check` | Verifica histórico de migrations |

## Estrutura (resumo)

```text
src/
  app/
    (auth)/                 # cadastro/login dono + criar barbearia
    barbearia/[slug]/       # página pública + área do cliente
    painel/[slug]/          # painel admin (dashboard/agenda/clientes/...)
    api/better-auth/        # auth
  components/               # UI e componentes de domínio
  lib/                      # auth, db, tema, utils
  modules/                  # actions/queries por domínio
drizzle/                    # migrations
docs/                       # checklists
```

## Observações

- Módulos legados (financeiro/estoque/relatórios etc.) foram removidos da navegação para manter o foco no fluxo da barbearia.
- Confirmações destrutivas (logout/excluir/desativar) usam Dialog shadcn.
- A página de configurações permite editar dados públicos e tema da barbearia.

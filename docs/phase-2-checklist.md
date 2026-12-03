# Fase 2 — Operacional

Objetivo: profissionais, serviços, clientes, agenda real e reserva pública.

## Entregue

- [x] CRUD de serviços com preço, duração, categoria e status.
- [x] CRUD de profissionais com contato, bio, status e desativação.
- [x] Horários de trabalho por dia da semana com pausa.
- [x] Vínculo automático de novos profissionais aos serviços ativos.
- [x] CRUD de clientes com telefone, e-mail, aniversário e observações.
- [x] Busca de clientes por nome, telefone ou e-mail.
- [x] Histórico de atendimentos do cliente.
- [x] Agenda diária com navegação por data.
- [x] Agendamento online feito somente pelo cliente.
- [x] Gestão visualiza a agenda do dia com os serviços.
- [x] Atendimento de balcão pela gestão, somente para o dia atual.
- [x] Adição de serviços em agendamento existente do dia, com recálculo de duração e total.
- [x] Cálculo automático de duração e total.
- [x] Consulta de disponibilidade por profissional, serviços e data.
- [x] Bloqueio de horários passados e pausas.
- [x] Transições de status: pendente, confirmado, em andamento, finalizado, cancelado e falta.
- [x] Histórico de status por agendamento.
- [x] Comissão gerada ao finalizar atendimento.
- [x] Atualização de visitas, total gasto e última visita do cliente.
- [x] Fluxo público real de reserva em `/b/[slug]`.
- [x] Home `/` redireciona para a barbearia padrão em `/b/[slug]`.
- [x] Barbearia padrão configurável por `DEFAULT_ORGANIZATION_SLUG`.
- [x] Painel do proprietário com URL própria em `/painel/[slug]`.
- [x] Cadastro e login de proprietário em `/cadastro` e `/entrar`.
- [x] Criação de barbearia em `/criar-barbearia`.
- [x] Cadastro de cliente por barbearia em `/b/[slug]/cadastro`.
- [x] Login de cliente por e-mail, telefone ou Google em `/b/[slug]/entrar`.
- [x] Área do cliente com histórico em `/b/[slug]/agendamentos`.
- [x] Reserva pública exige cliente autenticado e vinculado à barbearia.
- [x] Cliente existente por telefone é vinculado à conta no cadastro.
- [x] Redirecionamentos legados de `/sign-in`, `/onboarding` e `/agendar/[slug]`.
- [x] Conflito de agenda impedido pelo PostgreSQL.
- [x] Teste concorrente `npm run db:test-booking`.
- [x] `npm run db:verify` verde.
- [x] `npm run lint`, `npm run typecheck` e `npm run build` verdes.

## Pendente

- [ ] Visões semanal e mensal da agenda.
- [ ] Reagendamento com histórico.
- [ ] UI de bloqueios e exceções de horário.
- [ ] UI para habilitar/desabilitar serviços por profissional e preços específicos.
- [ ] Filtros da agenda por profissional e status.
- [ ] Motivo de cancelamento informado pelo usuário.
- [ ] Tags, preferências e aniversariantes no CRM.
- [ ] Regras de comissão configuráveis na UI.
- [ ] Rate limit e proteção anti-spam na reserva pública.
- [ ] Notificações de confirmação e lembrete.
- [ ] Testes E2E automatizados do fluxo público.
- [ ] Tratamento explícito de timezone por organização.

## Próxima fase

Fase 3 — Financeiro:

- pagamentos parciais e múltiplos;
- receitas e despesas;
- contas a pagar e receber;
- caixa e fechamento;
- relatórios e indicadores financeiros.

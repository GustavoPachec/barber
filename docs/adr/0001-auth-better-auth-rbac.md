# ADR 0001 — Better Auth + RBAC próprio

## Status

Aceito.

## Contexto

O app atual usa NextAuth com sessão global e sem separação por organização. O PRD exige login para proprietário, administrador, barbeiro e cliente, com permissões por organização e isolamento multi-tenant.

## Decisão

- Usar Better Auth para identidade, sessão, contas e verificação de e-mail.
- Manter RBAC próprio com `memberships`, `roles`, `permissions` e `role_permissions`.
- Não usar o plugin de organização do Better Auth como fonte de verdade de permissões na primeira versão.
- Sessão carrega `userId`. A organização ativa é resolvida por rota, convite ou seleção explícita.
- Toda operação de servidor valida `(userId, organizationId, permission)` no service layer.

## Consequências

- Flexibilidade para regras específicas por barbearia.
- Mais código de autorização para manter e testar.
- Cliente público não precisa de conta; é representado por `clients`, não por `auth_users`.

## Critérios de aceite

- Login funcional.
- Convite de membro funcional.
- Usuário sem membership não acessa dados da organização.
- Testes de permissão cobrem OWNER, ADMIN e BARBER.

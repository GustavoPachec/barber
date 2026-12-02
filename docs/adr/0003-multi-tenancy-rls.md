# ADR 0003 — Multi-tenancy por organização + RLS

## Status

Aceito.

## Contexto

O produto é SaaS multi-tenant. Cada organização representa uma barbearia com dados isolados. Vazamento entre tenants é falha crítica.

## Decisão

- Toda tabela de negócio possui `organization_id`.
- Todo acesso passa pelo service layer com `organizationId` obrigatório.
- Repositórios nunca aceitam consulta sem filtro de organização.
- RLS no PostgreSQL como proteção adicional.
- Em transações, definir `SET LOCAL app.current_organization_id`.
- Webhooks e jobs resolvem a organização pelo número/instância, nunca por input do usuário.
- IA recebe tools com `organizationId` injetado pelo servidor.

## Consequências

- Defesa em profundidade.
- Necessidade de testes de isolamento por organização.
- RLS exige cuidado com roles de conexão e migrations.

## Critérios de aceite

- Usuário da organização A não lê nem escreve dados da B.
- Webhook de instância A não cria dados em B.
- Testes automatizados cobrem leitura, escrita e agregações por tenant.

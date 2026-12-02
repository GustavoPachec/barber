# ADR 0002 — Drizzle ORM + Neon PostgreSQL

## Status

Aceito.

## Contexto

O app atual usa Prisma. O PRD define Drizzle ORM, PostgreSQL no Neon, transações e restrições avançadas para agenda e estoque.

## Decisão

- Substituir Prisma por Drizzle ORM.
- Usar `drizzle-kit` para geração e aplicação de migrations.
- Usar o driver `postgres` apontando para a URL pooled do Neon.
- Usar transações Drizzle para agenda, estoque, comissões e financeiro.
- Manter migrations em `drizzle/` versionadas no Git.

## Consequências

- Migração one-shot do schema Prisma para Drizzle.
- Consultas SQL explícitas e constraints do PostgreSQL ficam mais diretas.
- O app antigo continua funcionando até a Fase 1 concluir a troca de data layer.

## Critérios de aceite

- `npm run db:generate` gera migration.
- `npm run db:migrate` aplica em banco Neon de desenvolvimento.
- `npm run db:seed` popula duas organizações demo.
- CI valida migrations com `npm run db:check`.

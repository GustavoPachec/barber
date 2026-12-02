# ADR 0006 — Rewrite incremental preservando UI

## Status

Aceito.

## Contexto

O app atual já possui componentes visuais funcionais em shadcn/ui e tema escuro. O PRD exige grande mudança de arquitetura. Redesenhar tudo ao mesmo tempo aumenta risco e custo.

## Decisão

- Migrar para `src/` mantendo os componentes visuais atuais como base.
- Preservar identidade visual, cores, tipografia e padrões de card.
- Melhorar apenas usabilidade, espaçamento, responsividade, acessibilidade e estados de loading/erro.
- Trocar data layer e navegação por fases.
- Não avançar de fase com erro estrutural, de integridade ou de isolamento multi-tenant pendente.

## Consequências

- Menos retrabalho visual.
- Foco em arquitetura, segurança e regras de negócio.
- Componentes antigos serão portados e ajustados aos novos módulos.

## Critérios de aceite

- Página pública mantém experiência atual, mas usa dados da organização correta.
- Dashboard usa o mesmo design system.
- Nenhum componente novo foge dos tokens de tema existentes.

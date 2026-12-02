# ADR 0005 — WhatsApp, IA e handoff humano

## Status

Aceito.

## Contexto

O PRD exige Evolution API/Baileys para WhatsApp e Mastra AI para atendimento, memória e assistente administrativo. A IA não pode vazar dados entre organizações nem executar operações sensíveis sem controle.

## Decisão

- Criar abstração `WhatsAppProvider` com implementação inicial Evolution API.
- Webhooks são idempotentes por `provider_event_id`.
- Mensagens são idempotentes por `provider_message_id`.
- Conversa possui estado `BOT_ACTIVE`, `HUMAN_REQUESTED`, `HUMAN_ACTIVE`, `CLOSED`.
- IA só responde em `BOT_ACTIVE`.
- Mastra tools chamam services da aplicação; nunca executam SQL livre.
- Toda tool recebe `organizationId` e `actor` do servidor.
- Operações sensíveis geram `ai_approvals` e só executam após aprovação.
- Memória é isolada por organização e cliente.
- Dados transacionais são sempre consultados no banco oficial.

## Consequências

- Provedor de WhatsApp pode ser trocado sem alterar regras de negócio.
- Handoff humano é explícito e auditável.
- IA tem superfície limitada e testável.

## Critérios de aceite

- Webhook duplicado não duplica mensagem.
- IA não responde em `HUMAN_ACTIVE`.
- Tool sem permissão falha e registra auditoria.
- Memória do cliente A não aparece para cliente B nem para outra organização.

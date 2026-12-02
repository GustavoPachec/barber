import { pgEnum } from "drizzle-orm/pg-core"

export const appointmentStatusEnum = pgEnum("appointment_status", [
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "NO_SHOW",
  "EXPIRED",
])

export const appointmentSourceEnum = pgEnum("appointment_source", [
  "PUBLIC",
  "WHATSAPP",
  "DASHBOARD",
  "AI",
])

export const commissionRuleTypeEnum = pgEnum("commission_rule_type", [
  "PERCENTAGE",
  "FIXED",
])

export const commissionEntryStatusEnum = pgEnum("commission_entry_status", [
  "PENDING",
  "PARTIALLY_PAID",
  "PAID",
  "CANCELLED",
])

export const financeCategoryKindEnum = pgEnum("finance_category_kind", [
  "INCOME",
  "EXPENSE",
])

export const financialEntryTypeEnum = pgEnum("financial_entry_type", [
  "PAYABLE",
  "RECEIVABLE",
])

export const financialEntryStatusEnum = pgEnum("financial_entry_status", [
  "OPEN",
  "PARTIALLY_PAID",
  "PAID",
  "OVERDUE",
  "CANCELLED",
])

export const financialTransactionTypeEnum = pgEnum(
  "financial_transaction_type",
  ["INCOME", "EXPENSE"],
)

export const financialTransactionStatusEnum = pgEnum(
  "financial_transaction_status",
  ["PENDING", "COMPLETED", "CANCELLED"],
)

export const paymentMethodEnum = pgEnum("payment_method", [
  "CASH",
  "PIX",
  "DEBIT_CARD",
  "CREDIT_CARD",
  "OTHER",
])

export const paymentStatusEnum = pgEnum("payment_status", [
  "PENDING",
  "PAID",
  "PARTIALLY_REFUNDED",
  "REFUNDED",
  "FAILED",
])

export const cashRegisterStatusEnum = pgEnum("cash_register_status", [
  "OPEN",
  "CLOSED",
])

export const cashMovementTypeEnum = pgEnum("cash_movement_type", [
  "OPENING",
  "SALE",
  "SERVICE",
  "WITHDRAWAL",
  "DEPOSIT",
  "EXPENSE",
  "REFUND",
  "CLOSING_ADJUSTMENT",
])

export const stockMovementTypeEnum = pgEnum("stock_movement_type", [
  "PURCHASE",
  "SALE",
  "ADJUSTMENT",
  "LOSS",
  "RETURN",
])

export const saleStatusEnum = pgEnum("sale_status", [
  "OPEN",
  "COMPLETED",
  "CANCELLED",
  "REFUNDED",
])

export const whatsappInstanceStatusEnum = pgEnum("whatsapp_instance_status", [
  "DISCONNECTED",
  "CONNECTING",
  "CONNECTED",
  "ERROR",
])

export const whatsappConversationStatusEnum = pgEnum(
  "whatsapp_conversation_status",
  ["BOT_ACTIVE", "HUMAN_REQUESTED", "HUMAN_ACTIVE", "CLOSED"],
)

export const whatsappMessageDirectionEnum = pgEnum(
  "whatsapp_message_direction",
  ["INBOUND", "OUTBOUND"],
)

export const whatsappMessageStatusEnum = pgEnum("whatsapp_message_status", [
  "PENDING",
  "SENT",
  "DELIVERED",
  "READ",
  "FAILED",
])

export const aiToolExecutionStatusEnum = pgEnum("ai_tool_execution_status", [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "EXECUTED",
  "FAILED",
])

export const aiApprovalStatusEnum = pgEnum("ai_approval_status", [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "EXPIRED",
])

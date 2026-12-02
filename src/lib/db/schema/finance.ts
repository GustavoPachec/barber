import { relations, sql } from "drizzle-orm"
import {
  type AnyPgColumn,
  boolean,
  check,
  date,
  index,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { appointments } from "./appointments"
import { authUsers } from "./auth"
import { clients } from "./clients"
import {
  cashMovementTypeEnum,
  cashRegisterStatusEnum,
  financeCategoryKindEnum,
  financialEntryStatusEnum,
  financialEntryTypeEnum,
  financialTransactionStatusEnum,
  financialTransactionTypeEnum,
  paymentMethodEnum,
  paymentStatusEnum,
} from "./enums"
import { sales } from "./inventory"
import { organizations } from "./organizations"
import { professionals } from "./professionals"

export const financeCategories = pgTable(
  "finance_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    kind: financeCategoryKindEnum("kind").notNull(),
    parentId: uuid("parent_id").references(
      (): AnyPgColumn => financeCategories.id,
      {
        onDelete: "set null",
      },
    ),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("finance_categories_organization_kind_name_unique").on(
      table.organizationId,
      table.kind,
      table.name,
    ),
    index("finance_categories_organization_id_idx").on(table.organizationId),
  ],
)

export const cashRegisters = pgTable(
  "cash_registers",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    openedByUserId: text("opened_by_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    closedByUserId: text("closed_by_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    openedAt: timestamp("opened_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    openingAmount: numeric("opening_amount", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    closingAmount: numeric("closing_amount", { precision: 10, scale: 2 }),
    expectedAmount: numeric("expected_amount", { precision: 10, scale: 2 }),
    difference: numeric("difference", { precision: 10, scale: 2 }),
    status: cashRegisterStatusEnum("status").notNull().default("OPEN"),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("cash_registers_organization_open_unique")
      .on(table.organizationId)
      .where(sql`${table.status} = 'OPEN'`),
    index("cash_registers_organization_opened_idx").on(
      table.organizationId,
      table.openedAt,
    ),
    check(
      "cash_registers_opening_amount_non_negative",
      sql`${table.openingAmount} >= 0`,
    ),
    check(
      "cash_registers_closing_amount_non_negative",
      sql`${table.closingAmount} is null or ${table.closingAmount} >= 0`,
    ),
  ],
)

export const financialEntries = pgTable(
  "financial_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    type: financialEntryTypeEnum("type").notNull(),
    status: financialEntryStatusEnum("status").notNull().default("OPEN"),
    description: text("description").notNull(),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    paidAmount: numeric("paid_amount", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    dueDate: date("due_date", { mode: "date" }),
    categoryId: uuid("category_id").references(() => financeCategories.id, {
      onDelete: "set null",
    }),
    clientId: uuid("client_id").references(() => clients.id, {
      onDelete: "set null",
    }),
    professionalId: uuid("professional_id").references(() => professionals.id, {
      onDelete: "set null",
    }),
    appointmentId: uuid("appointment_id").references(() => appointments.id, {
      onDelete: "set null",
    }),
    saleId: uuid("sale_id").references(() => sales.id, {
      onDelete: "set null",
    }),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("financial_entries_organization_status_due_idx").on(
      table.organizationId,
      table.status,
      table.dueDate,
    ),
    index("financial_entries_organization_type_idx").on(
      table.organizationId,
      table.type,
    ),
    check("financial_entries_amount_non_negative", sql`${table.amount} >= 0`),
    check(
      "financial_entries_paid_amount_non_negative",
      sql`${table.paidAmount} >= 0`,
    ),
  ],
)

export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    method: paymentMethodEnum("method").notNull(),
    status: paymentStatusEnum("status").notNull().default("PAID"),
    paidAt: timestamp("paid_at", { withTimezone: true }).notNull().defaultNow(),
    appointmentId: uuid("appointment_id").references(() => appointments.id, {
      onDelete: "set null",
    }),
    saleId: uuid("sale_id").references(() => sales.id, {
      onDelete: "set null",
    }),
    financialEntryId: uuid("financial_entry_id").references(
      () => financialEntries.id,
      { onDelete: "set null" },
    ),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("payments_organization_paid_at_idx").on(
      table.organizationId,
      table.paidAt,
    ),
    index("payments_organization_appointment_idx").on(
      table.organizationId,
      table.appointmentId,
    ),
    index("payments_organization_sale_idx").on(
      table.organizationId,
      table.saleId,
    ),
    check("payments_amount_non_zero", sql`${table.amount} <> 0`),
  ],
)

export const financialTransactions = pgTable(
  "financial_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    type: financialTransactionTypeEnum("type").notNull(),
    status: financialTransactionStatusEnum("status")
      .notNull()
      .default("COMPLETED"),
    description: text("description").notNull(),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }).notNull().defaultNow(),
    categoryId: uuid("category_id").references(() => financeCategories.id, {
      onDelete: "set null",
    }),
    entryId: uuid("entry_id").references(() => financialEntries.id, {
      onDelete: "set null",
    }),
    paymentId: uuid("payment_id").references(() => payments.id, {
      onDelete: "set null",
    }),
    appointmentId: uuid("appointment_id").references(() => appointments.id, {
      onDelete: "set null",
    }),
    saleId: uuid("sale_id").references(() => sales.id, {
      onDelete: "set null",
    }),
    cashRegisterId: uuid("cash_register_id").references(
      () => cashRegisters.id,
      {
        onDelete: "set null",
      },
    ),
    createdByUserId: text("created_by_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("financial_transactions_organization_paid_idx").on(
      table.organizationId,
      table.paidAt,
    ),
    index("financial_transactions_organization_type_idx").on(
      table.organizationId,
      table.type,
    ),
    index("financial_transactions_organization_cash_register_idx").on(
      table.organizationId,
      table.cashRegisterId,
    ),
    check(
      "financial_transactions_amount_non_negative",
      sql`${table.amount} >= 0`,
    ),
  ],
)

export const cashMovements = pgTable(
  "cash_movements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    cashRegisterId: uuid("cash_register_id")
      .notNull()
      .references(() => cashRegisters.id, { onDelete: "cascade" }),
    type: cashMovementTypeEnum("type").notNull(),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    description: text("description"),
    referenceType: text("reference_type"),
    referenceId: text("reference_id"),
    createdByUserId: text("created_by_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("cash_movements_register_created_idx").on(
      table.cashRegisterId,
      table.createdAt,
    ),
    index("cash_movements_organization_id_idx").on(table.organizationId),
    check("cash_movements_amount_non_negative", sql`${table.amount} >= 0`),
  ],
)

export const financeCategoriesRelations = relations(
  financeCategories,
  ({ one, many }) => ({
    parent: one(financeCategories, {
      fields: [financeCategories.parentId],
      references: [financeCategories.id],
    }),
    children: many(financeCategories),
  }),
)

export const cashRegistersRelations = relations(
  cashRegisters,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [cashRegisters.organizationId],
      references: [organizations.id],
    }),
    movements: many(cashMovements),
  }),
)

export const financialEntriesRelations = relations(
  financialEntries,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [financialEntries.organizationId],
      references: [organizations.id],
    }),
    category: one(financeCategories, {
      fields: [financialEntries.categoryId],
      references: [financeCategories.id],
    }),
    payments: many(payments),
    transactions: many(financialTransactions),
  }),
)

export const paymentsRelations = relations(payments, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [payments.organizationId],
    references: [organizations.id],
  }),
  appointment: one(appointments, {
    fields: [payments.appointmentId],
    references: [appointments.id],
  }),
  sale: one(sales, {
    fields: [payments.saleId],
    references: [sales.id],
  }),
  financialEntry: one(financialEntries, {
    fields: [payments.financialEntryId],
    references: [financialEntries.id],
  }),
  transactions: many(financialTransactions),
}))

export const financialTransactionsRelations = relations(
  financialTransactions,
  ({ one }) => ({
    organization: one(organizations, {
      fields: [financialTransactions.organizationId],
      references: [organizations.id],
    }),
    category: one(financeCategories, {
      fields: [financialTransactions.categoryId],
      references: [financeCategories.id],
    }),
    entry: one(financialEntries, {
      fields: [financialTransactions.entryId],
      references: [financialEntries.id],
    }),
    payment: one(payments, {
      fields: [financialTransactions.paymentId],
      references: [payments.id],
    }),
    cashRegister: one(cashRegisters, {
      fields: [financialTransactions.cashRegisterId],
      references: [cashRegisters.id],
    }),
  }),
)

export const cashMovementsRelations = relations(cashMovements, ({ one }) => ({
  cashRegister: one(cashRegisters, {
    fields: [cashMovements.cashRegisterId],
    references: [cashRegisters.id],
  }),
}))

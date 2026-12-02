import { relations, sql } from "drizzle-orm"
import {
  boolean,
  check,
  index,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { appointmentItems, appointments } from "./appointments"
import { authUsers } from "./auth"
import { commissionEntryStatusEnum, commissionRuleTypeEnum } from "./enums"
import { organizations } from "./organizations"
import { professionals } from "./professionals"
import { services } from "./services"

export const commissionRules = pgTable(
  "commission_rules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    professionalId: uuid("professional_id").references(() => professionals.id, {
      onDelete: "cascade",
    }),
    serviceId: uuid("service_id").references(() => services.id, {
      onDelete: "cascade",
    }),
    type: commissionRuleTypeEnum("type").notNull(),
    value: numeric("value", { precision: 10, scale: 2 }).notNull(),
    validFrom: timestamp("valid_from", { withTimezone: true })
      .notNull()
      .defaultNow(),
    validTo: timestamp("valid_to", { withTimezone: true }),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("commission_rules_organization_professional_idx").on(
      table.organizationId,
      table.professionalId,
    ),
    index("commission_rules_organization_service_idx").on(
      table.organizationId,
      table.serviceId,
    ),
    check("commission_rules_value_non_negative", sql`${table.value} >= 0`),
    check(
      "commission_rules_percentage_range",
      sql`${table.type} <> 'PERCENTAGE' or (${table.value} >= 0 and ${table.value} <= 100)`,
    ),
  ],
)

export const commissionEntries = pgTable(
  "commission_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    appointmentId: uuid("appointment_id")
      .notNull()
      .references(() => appointments.id, { onDelete: "cascade" }),
    appointmentItemId: uuid("appointment_item_id")
      .notNull()
      .references(() => appointmentItems.id, { onDelete: "cascade" }),
    professionalId: uuid("professional_id")
      .notNull()
      .references(() => professionals.id, { onDelete: "restrict" }),
    baseAmount: numeric("base_amount", { precision: 10, scale: 2 }).notNull(),
    ruleId: uuid("rule_id").references(() => commissionRules.id, {
      onDelete: "set null",
    }),
    ruleSnapshot: jsonb("rule_snapshot")
      .$type<Record<string, unknown>>()
      .notNull(),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    status: commissionEntryStatusEnum("status").notNull().default("PENDING"),
    paidAmount: numeric("paid_amount", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("commission_entries_appointment_item_unique").on(
      table.appointmentItemId,
    ),
    index("commission_entries_organization_professional_status_idx").on(
      table.organizationId,
      table.professionalId,
      table.status,
    ),
    check(
      "commission_entries_base_amount_non_negative",
      sql`${table.baseAmount} >= 0`,
    ),
    check("commission_entries_amount_non_negative", sql`${table.amount} >= 0`),
    check(
      "commission_entries_paid_amount_non_negative",
      sql`${table.paidAmount} >= 0`,
    ),
  ],
)

export const commissionPayments = pgTable(
  "commission_payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    professionalId: uuid("professional_id")
      .notNull()
      .references(() => professionals.id, { onDelete: "restrict" }),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }).notNull().defaultNow(),
    notes: text("notes"),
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
    index("commission_payments_organization_professional_paid_idx").on(
      table.organizationId,
      table.professionalId,
      table.paidAt,
    ),
    check("commission_payments_amount_non_negative", sql`${table.amount} >= 0`),
  ],
)

export const commissionPaymentItems = pgTable(
  "commission_payment_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    paymentId: uuid("payment_id")
      .notNull()
      .references(() => commissionPayments.id, { onDelete: "cascade" }),
    commissionEntryId: uuid("commission_entry_id")
      .notNull()
      .references(() => commissionEntries.id, { onDelete: "cascade" }),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("commission_payment_items_payment_entry_unique").on(
      table.paymentId,
      table.commissionEntryId,
    ),
    index("commission_payment_items_entry_id_idx").on(table.commissionEntryId),
    check(
      "commission_payment_items_amount_non_negative",
      sql`${table.amount} >= 0`,
    ),
  ],
)

export const commissionRulesRelations = relations(
  commissionRules,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [commissionRules.organizationId],
      references: [organizations.id],
    }),
    professional: one(professionals, {
      fields: [commissionRules.professionalId],
      references: [professionals.id],
    }),
    service: one(services, {
      fields: [commissionRules.serviceId],
      references: [services.id],
    }),
    entries: many(commissionEntries),
  }),
)

export const commissionEntriesRelations = relations(
  commissionEntries,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [commissionEntries.organizationId],
      references: [organizations.id],
    }),
    appointment: one(appointments, {
      fields: [commissionEntries.appointmentId],
      references: [appointments.id],
    }),
    appointmentItem: one(appointmentItems, {
      fields: [commissionEntries.appointmentItemId],
      references: [appointmentItems.id],
    }),
    professional: one(professionals, {
      fields: [commissionEntries.professionalId],
      references: [professionals.id],
    }),
    rule: one(commissionRules, {
      fields: [commissionEntries.ruleId],
      references: [commissionRules.id],
    }),
    payments: many(commissionPaymentItems),
  }),
)

export const commissionPaymentsRelations = relations(
  commissionPayments,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [commissionPayments.organizationId],
      references: [organizations.id],
    }),
    professional: one(professionals, {
      fields: [commissionPayments.professionalId],
      references: [professionals.id],
    }),
    items: many(commissionPaymentItems),
  }),
)

export const commissionPaymentItemsRelations = relations(
  commissionPaymentItems,
  ({ one }) => ({
    payment: one(commissionPayments, {
      fields: [commissionPaymentItems.paymentId],
      references: [commissionPayments.id],
    }),
    commissionEntry: one(commissionEntries, {
      fields: [commissionPaymentItems.commissionEntryId],
      references: [commissionEntries.id],
    }),
  }),
)

import { relations, sql } from "drizzle-orm"
import {
  check,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { authUsers } from "./auth"
import { clients } from "./clients"
import {
  appointmentSourceEnum,
  appointmentStatusEnum,
  commissionRuleTypeEnum,
} from "./enums"
import { organizations } from "./organizations"
import { professionals } from "./professionals"
import { services } from "./services"

export const appointments = pgTable(
  "appointments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "restrict" }),
    professionalId: uuid("professional_id")
      .notNull()
      .references(() => professionals.id, { onDelete: "restrict" }),
    status: appointmentStatusEnum("status").notNull().default("PENDING"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    subtotal: numeric("subtotal", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    discount: numeric("discount", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    total: numeric("total", { precision: 10, scale: 2 }).notNull().default("0"),
    notes: text("notes"),
    source: appointmentSourceEnum("source").notNull().default("DASHBOARD"),
    createdByUserId: text("created_by_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    cancelledAt: timestamp("cancelled_at", { withTimezone: true }),
    cancellationReason: text("cancellation_reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("appointments_organization_professional_starts_idx").on(
      table.organizationId,
      table.professionalId,
      table.startsAt,
    ),
    index("appointments_organization_client_idx").on(
      table.organizationId,
      table.clientId,
    ),
    index("appointments_organization_status_idx").on(
      table.organizationId,
      table.status,
    ),
    check("appointments_time_range", sql`${table.endsAt} > ${table.startsAt}`),
    check("appointments_subtotal_non_negative", sql`${table.subtotal} >= 0`),
    check("appointments_discount_non_negative", sql`${table.discount} >= 0`),
    check("appointments_total_non_negative", sql`${table.total} >= 0`),
  ],
)

export const appointmentItems = pgTable(
  "appointment_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    appointmentId: uuid("appointment_id")
      .notNull()
      .references(() => appointments.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "restrict" }),
    serviceName: text("service_name").notNull(),
    durationMinutes: integer("duration_minutes").notNull(),
    price: numeric("price", { precision: 10, scale: 2 }).notNull(),
    commissionType: commissionRuleTypeEnum("commission_type"),
    commissionValue: numeric("commission_value", {
      precision: 10,
      scale: 2,
    }),
    order: integer("order").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("appointment_items_appointment_order_unique").on(
      table.appointmentId,
      table.order,
    ),
    index("appointment_items_organization_id_idx").on(table.organizationId),
    index("appointment_items_service_id_idx").on(table.serviceId),
    check(
      "appointment_items_duration_positive",
      sql`${table.durationMinutes} > 0`,
    ),
    check("appointment_items_price_non_negative", sql`${table.price} >= 0`),
    check("appointment_items_order_non_negative", sql`${table.order} >= 0`),
  ],
)

export const appointmentStatusHistory = pgTable(
  "appointment_status_history",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    appointmentId: uuid("appointment_id")
      .notNull()
      .references(() => appointments.id, { onDelete: "cascade" }),
    fromStatus: appointmentStatusEnum("from_status"),
    toStatus: appointmentStatusEnum("to_status").notNull(),
    changedByUserId: text("changed_by_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("appointment_status_history_appointment_idx").on(
      table.appointmentId,
      table.createdAt,
    ),
    index("appointment_status_history_organization_id_idx").on(
      table.organizationId,
    ),
  ],
)

export const appointmentsRelations = relations(
  appointments,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [appointments.organizationId],
      references: [organizations.id],
    }),
    client: one(clients, {
      fields: [appointments.clientId],
      references: [clients.id],
    }),
    professional: one(professionals, {
      fields: [appointments.professionalId],
      references: [professionals.id],
    }),
    items: many(appointmentItems),
    statusHistory: many(appointmentStatusHistory),
  }),
)

export const appointmentItemsRelations = relations(
  appointmentItems,
  ({ one }) => ({
    appointment: one(appointments, {
      fields: [appointmentItems.appointmentId],
      references: [appointments.id],
    }),
    service: one(services, {
      fields: [appointmentItems.serviceId],
      references: [services.id],
    }),
  }),
)

export const appointmentStatusHistoryRelations = relations(
  appointmentStatusHistory,
  ({ one }) => ({
    appointment: one(appointments, {
      fields: [appointmentStatusHistory.appointmentId],
      references: [appointments.id],
    }),
  }),
)

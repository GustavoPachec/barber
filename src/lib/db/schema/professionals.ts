import { relations, sql } from "drizzle-orm"
import {
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { authUsers } from "./auth"
import { commissionRuleTypeEnum } from "./enums"
import { organizations } from "./organizations"
import { services } from "./services"

export const professionals = pgTable(
  "professionals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    phone: text("phone"),
    email: text("email"),
    imageUrl: text("image_url"),
    bio: text("bio"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("professionals_organization_name_idx").on(
      table.organizationId,
      table.name,
    ),
    index("professionals_organization_active_idx")
      .on(table.organizationId, table.isActive)
      .where(sql`${table.isActive} = true`),
    uniqueIndex("professionals_organization_user_unique")
      .on(table.organizationId, table.userId)
      .where(sql`${table.userId} is not null`),
    uniqueIndex("professionals_organization_email_unique")
      .on(table.organizationId, table.email)
      .where(sql`${table.email} is not null`),
  ],
)

export const professionalServices = pgTable(
  "professional_services",
  {
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    professionalId: uuid("professional_id")
      .notNull()
      .references(() => professionals.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "cascade" }),
    customPrice: numeric("custom_price", { precision: 10, scale: 2 }),
    customDurationMinutes: integer("custom_duration_minutes"),
    commissionType: commissionRuleTypeEnum("commission_type"),
    commissionValue: numeric("commission_value", {
      precision: 10,
      scale: 2,
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({
      name: "professional_services_pk",
      columns: [table.professionalId, table.serviceId],
    }),
    index("professional_services_organization_id_idx").on(table.organizationId),
    index("professional_services_service_id_idx").on(table.serviceId),
    check(
      "professional_services_custom_price_non_negative",
      sql`${table.customPrice} is null or ${table.customPrice} >= 0`,
    ),
    check(
      "professional_services_custom_duration_positive",
      sql`${table.customDurationMinutes} is null or ${table.customDurationMinutes} > 0`,
    ),
    check(
      "professional_services_commission_value_non_negative",
      sql`${table.commissionValue} is null or ${table.commissionValue} >= 0`,
    ),
  ],
)

export const workingHours = pgTable(
  "working_hours",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    professionalId: uuid("professional_id")
      .notNull()
      .references(() => professionals.id, { onDelete: "cascade" }),
    weekday: integer("weekday").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    breakStart: time("break_start"),
    breakEnd: time("break_end"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("working_hours_professional_weekday_idx").on(
      table.professionalId,
      table.weekday,
    ),
    index("working_hours_organization_id_idx").on(table.organizationId),
    check(
      "working_hours_weekday_range",
      sql`${table.weekday} >= 0 and ${table.weekday} <= 6`,
    ),
    check(
      "working_hours_time_range",
      sql`${table.startTime} < ${table.endTime}`,
    ),
    check(
      "working_hours_break_range",
      sql`(${table.breakStart} is null and ${table.breakEnd} is null) or (${table.breakStart} is not null and ${table.breakEnd} is not null and ${table.breakStart} < ${table.breakEnd})`,
    ),
  ],
)

export const professionalScheduleExceptions = pgTable(
  "professional_schedule_exceptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    professionalId: uuid("professional_id")
      .notNull()
      .references(() => professionals.id, { onDelete: "cascade" }),
    date: date("date", { mode: "date" }).notNull(),
    startTime: time("start_time"),
    endTime: time("end_time"),
    isAvailable: boolean("is_available").notNull().default(false),
    reason: text("reason"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("schedule_exceptions_professional_date_idx").on(
      table.professionalId,
      table.date,
    ),
    index("schedule_exceptions_organization_id_idx").on(table.organizationId),
    check(
      "schedule_exceptions_time_range",
      sql`(${table.startTime} is null and ${table.endTime} is null) or (${table.startTime} is not null and ${table.endTime} is not null and ${table.startTime} < ${table.endTime})`,
    ),
  ],
)

export const professionalsRelations = relations(
  professionals,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [professionals.organizationId],
      references: [organizations.id],
    }),
    user: one(authUsers, {
      fields: [professionals.userId],
      references: [authUsers.id],
    }),
    services: many(professionalServices),
    workingHours: many(workingHours),
    scheduleExceptions: many(professionalScheduleExceptions),
  }),
)

export const professionalServicesRelations = relations(
  professionalServices,
  ({ one }) => ({
    professional: one(professionals, {
      fields: [professionalServices.professionalId],
      references: [professionals.id],
    }),
    service: one(services, {
      fields: [professionalServices.serviceId],
      references: [services.id],
    }),
  }),
)

export const workingHoursRelations = relations(workingHours, ({ one }) => ({
  professional: one(professionals, {
    fields: [workingHours.professionalId],
    references: [professionals.id],
  }),
}))

export const professionalScheduleExceptionsRelations = relations(
  professionalScheduleExceptions,
  ({ one }) => ({
    professional: one(professionals, {
      fields: [professionalScheduleExceptions.professionalId],
      references: [professionals.id],
    }),
  }),
)

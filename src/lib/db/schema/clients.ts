import { relations, sql } from "drizzle-orm"
import {
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { authUsers } from "./auth"
import { organizations } from "./organizations"
import { professionals } from "./professionals"

export const clients = pgTable(
  "clients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phoneE164: text("phone_e164").notNull(),
    email: text("email"),
    birthDate: date("birth_date", { mode: "date" }),
    notes: text("notes"),
    lastVisitAt: timestamp("last_visit_at", { withTimezone: true }),
    totalSpent: numeric("total_spent", { precision: 12, scale: 2 })
      .notNull()
      .default("0"),
    visitCount: integer("visit_count").notNull().default(0),
    authUserId: text("auth_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    createdByUserId: text("created_by_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("clients_organization_phone_unique")
      .on(table.organizationId, table.phoneE164)
      .where(sql`${table.deletedAt} is null`),
    uniqueIndex("clients_organization_auth_user_unique")
      .on(table.organizationId, table.authUserId)
      .where(sql`${table.authUserId} is not null`),
    index("clients_organization_name_idx").on(table.organizationId, table.name),
    index("clients_organization_email_idx")
      .on(table.organizationId, table.email)
      .where(sql`${table.email} is not null`),
  ],
)

export const customerPreferences = pgTable(
  "customer_preferences",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    preferredProfessionalId: uuid("preferred_professional_id").references(
      () => professionals.id,
      { onDelete: "set null" },
    ),
    preferredServices: jsonb("preferred_services")
      .$type<string[]>()
      .notNull()
      .default([]),
    preferredTimes: jsonb("preferred_times")
      .$type<string[]>()
      .notNull()
      .default([]),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("customer_preferences_client_unique").on(table.clientId),
    index("customer_preferences_organization_id_idx").on(table.organizationId),
  ],
)

export const customerTags = pgTable(
  "customer_tags",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    color: text("color").notNull().default("#8b5cf6"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("customer_tags_organization_name_unique").on(
      table.organizationId,
      table.name,
    ),
    index("customer_tags_organization_id_idx").on(table.organizationId),
  ],
)

export const clientTags = pgTable(
  "client_tags",
  {
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: uuid("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => customerTags.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({
      name: "client_tags_pk",
      columns: [table.clientId, table.tagId],
    }),
    index("client_tags_organization_id_idx").on(table.organizationId),
    index("client_tags_tag_id_idx").on(table.tagId),
  ],
)

export const clientsRelations = relations(clients, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [clients.organizationId],
    references: [organizations.id],
  }),
  preferences: one(customerPreferences, {
    fields: [clients.id],
    references: [customerPreferences.clientId],
  }),
  tags: many(clientTags),
}))

export const customerPreferencesRelations = relations(
  customerPreferences,
  ({ one }) => ({
    client: one(clients, {
      fields: [customerPreferences.clientId],
      references: [clients.id],
    }),
    preferredProfessional: one(professionals, {
      fields: [customerPreferences.preferredProfessionalId],
      references: [professionals.id],
    }),
  }),
)

export const customerTagsRelations = relations(customerTags, ({ many }) => ({
  clients: many(clientTags),
}))

export const clientTagsRelations = relations(clientTags, ({ one }) => ({
  client: one(clients, {
    fields: [clientTags.clientId],
    references: [clients.id],
  }),
  tag: one(customerTags, {
    fields: [clientTags.tagId],
    references: [customerTags.id],
  }),
}))

import { relations, sql } from "drizzle-orm"
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"
import { organizations } from "./organizations"

export const services = pgTable(
  "services",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    category: text("category"),
    price: numeric("price", { precision: 10, scale: 2 }).notNull().default("0"),
    durationMinutes: integer("duration_minutes").notNull(),
    imageUrl: text("image_url"),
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
    index("services_organization_name_idx").on(
      table.organizationId,
      table.name,
    ),
    index("services_organization_active_idx")
      .on(table.organizationId, table.isActive)
      .where(sql`${table.isActive} = true`),
    check("services_price_non_negative", sql`${table.price} >= 0`),
    check("services_duration_positive", sql`${table.durationMinutes} > 0`),
  ],
)

export const servicesRelations = relations(services, ({ one }) => ({
  organization: one(organizations, {
    fields: [services.organizationId],
    references: [organizations.id],
  }),
}))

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
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { appointments } from "./appointments"
import { authUsers } from "./auth"
import { clients } from "./clients"
import { saleStatusEnum, stockMovementTypeEnum } from "./enums"
import { organizations } from "./organizations"

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    sku: text("sku"),
    barcode: text("barcode"),
    salePrice: numeric("sale_price", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    costPrice: numeric("cost_price", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    quantity: integer("quantity").notNull().default(0),
    minimumStock: integer("minimum_stock").notNull().default(0),
    unit: text("unit").notNull().default("un"),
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
    uniqueIndex("products_organization_sku_unique")
      .on(table.organizationId, table.sku)
      .where(sql`${table.sku} is not null`),
    uniqueIndex("products_organization_barcode_unique")
      .on(table.organizationId, table.barcode)
      .where(sql`${table.barcode} is not null`),
    index("products_organization_name_idx").on(
      table.organizationId,
      table.name,
    ),
    check("products_quantity_non_negative", sql`${table.quantity} >= 0`),
    check(
      "products_minimum_stock_non_negative",
      sql`${table.minimumStock} >= 0`,
    ),
    check("products_sale_price_non_negative", sql`${table.salePrice} >= 0`),
    check("products_cost_price_non_negative", sql`${table.costPrice} >= 0`),
  ],
)

export const stockMovements = pgTable(
  "stock_movements",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    type: stockMovementTypeEnum("type").notNull(),
    quantity: integer("quantity").notNull(),
    unitCost: numeric("unit_cost", { precision: 10, scale: 2 }),
    referenceType: text("reference_type"),
    referenceId: text("reference_id"),
    notes: text("notes"),
    createdByUserId: text("created_by_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("stock_movements_product_created_idx").on(
      table.productId,
      table.createdAt,
    ),
    index("stock_movements_organization_id_idx").on(table.organizationId),
    check("stock_movements_quantity_non_zero", sql`${table.quantity} <> 0`),
  ],
)

export const sales = pgTable(
  "sales",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: uuid("client_id").references(() => clients.id, {
      onDelete: "set null",
    }),
    appointmentId: uuid("appointment_id").references(() => appointments.id, {
      onDelete: "set null",
    }),
    status: saleStatusEnum("status").notNull().default("OPEN"),
    subtotal: numeric("subtotal", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    discount: numeric("discount", { precision: 10, scale: 2 })
      .notNull()
      .default("0"),
    total: numeric("total", { precision: 10, scale: 2 }).notNull().default("0"),
    soldAt: timestamp("sold_at", { withTimezone: true }).notNull().defaultNow(),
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
    index("sales_organization_sold_at_idx").on(
      table.organizationId,
      table.soldAt,
    ),
    index("sales_organization_client_idx").on(
      table.organizationId,
      table.clientId,
    ),
    check("sales_subtotal_non_negative", sql`${table.subtotal} >= 0`),
    check("sales_discount_non_negative", sql`${table.discount} >= 0`),
    check("sales_total_non_negative", sql`${table.total} >= 0`),
  ],
)

export const saleItems = pgTable(
  "sale_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    saleId: uuid("sale_id")
      .notNull()
      .references(() => sales.id, { onDelete: "cascade" }),
    productId: uuid("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "restrict" }),
    productName: text("product_name").notNull(),
    quantity: integer("quantity").notNull(),
    unitPrice: numeric("unit_price", { precision: 10, scale: 2 }).notNull(),
    total: numeric("total", { precision: 10, scale: 2 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("sale_items_sale_id_idx").on(table.saleId),
    index("sale_items_product_id_idx").on(table.productId),
    index("sale_items_organization_id_idx").on(table.organizationId),
    check("sale_items_quantity_positive", sql`${table.quantity} > 0`),
    check("sale_items_unit_price_non_negative", sql`${table.unitPrice} >= 0`),
    check("sale_items_total_non_negative", sql`${table.total} >= 0`),
  ],
)

export const productsRelations = relations(products, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [products.organizationId],
    references: [organizations.id],
  }),
  movements: many(stockMovements),
  saleItems: many(saleItems),
}))

export const stockMovementsRelations = relations(stockMovements, ({ one }) => ({
  product: one(products, {
    fields: [stockMovements.productId],
    references: [products.id],
  }),
}))

export const salesRelations = relations(sales, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [sales.organizationId],
    references: [organizations.id],
  }),
  client: one(clients, {
    fields: [sales.clientId],
    references: [clients.id],
  }),
  appointment: one(appointments, {
    fields: [sales.appointmentId],
    references: [appointments.id],
  }),
  items: many(saleItems),
}))

export const saleItemsRelations = relations(saleItems, ({ one }) => ({
  sale: one(sales, {
    fields: [saleItems.saleId],
    references: [sales.id],
  }),
  product: one(products, {
    fields: [saleItems.productId],
    references: [products.id],
  }),
}))

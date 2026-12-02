import { relations } from "drizzle-orm"
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { authUsers } from "./auth"
import { clients } from "./clients"
import {
  whatsappConversationStatusEnum,
  whatsappInstanceStatusEnum,
  whatsappMessageDirectionEnum,
  whatsappMessageStatusEnum,
} from "./enums"
import { organizations } from "./organizations"

export const whatsappInstances = pgTable(
  "whatsapp_instances",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    provider: text("provider").notNull().default("evolution"),
    instanceName: text("instance_name").notNull(),
    phoneNumber: text("phone_number"),
    status: whatsappInstanceStatusEnum("status")
      .notNull()
      .default("DISCONNECTED"),
    qrCode: text("qr_code"),
    lastQrCodeAt: timestamp("last_qr_code_at", { withTimezone: true }),
    connectedAt: timestamp("connected_at", { withTimezone: true }),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("whatsapp_instances_instance_name_unique").on(
      table.instanceName,
    ),
    index("whatsapp_instances_organization_status_idx").on(
      table.organizationId,
      table.status,
    ),
  ],
)

export const whatsappConversations = pgTable(
  "whatsapp_conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    instanceId: uuid("instance_id")
      .notNull()
      .references(() => whatsappInstances.id, { onDelete: "cascade" }),
    clientId: uuid("client_id").references(() => clients.id, {
      onDelete: "set null",
    }),
    status: whatsappConversationStatusEnum("status")
      .notNull()
      .default("BOT_ACTIVE"),
    assignedUserId: text("assigned_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("whatsapp_conversations_organization_status_idx").on(
      table.organizationId,
      table.status,
    ),
    index("whatsapp_conversations_instance_client_idx").on(
      table.instanceId,
      table.clientId,
    ),
  ],
)

export const whatsappMessages = pgTable(
  "whatsapp_messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => whatsappConversations.id, { onDelete: "cascade" }),
    providerMessageId: text("provider_message_id").notNull(),
    direction: whatsappMessageDirectionEnum("direction").notNull(),
    status: whatsappMessageStatusEnum("status").notNull().default("PENDING"),
    type: text("type").notNull().default("text"),
    content: text("content"),
    mediaUrl: text("media_url"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    sentAt: timestamp("sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("whatsapp_messages_provider_message_unique").on(
      table.providerMessageId,
    ),
    index("whatsapp_messages_conversation_created_idx").on(
      table.conversationId,
      table.createdAt,
    ),
    index("whatsapp_messages_organization_id_idx").on(table.organizationId),
  ],
)

export const whatsappEvents = pgTable(
  "whatsapp_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    instanceId: uuid("instance_id").references(() => whatsappInstances.id, {
      onDelete: "set null",
    }),
    providerEventId: text("provider_event_id").notNull(),
    eventType: text("event_type").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    processedAt: timestamp("processed_at", { withTimezone: true }),
    error: text("error"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("whatsapp_events_provider_event_unique").on(
      table.providerEventId,
    ),
    index("whatsapp_events_organization_created_idx").on(
      table.organizationId,
      table.createdAt,
    ),
  ],
)

export const whatsappInstancesRelations = relations(
  whatsappInstances,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [whatsappInstances.organizationId],
      references: [organizations.id],
    }),
    conversations: many(whatsappConversations),
    events: many(whatsappEvents),
  }),
)

export const whatsappConversationsRelations = relations(
  whatsappConversations,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [whatsappConversations.organizationId],
      references: [organizations.id],
    }),
    instance: one(whatsappInstances, {
      fields: [whatsappConversations.instanceId],
      references: [whatsappInstances.id],
    }),
    client: one(clients, {
      fields: [whatsappConversations.clientId],
      references: [clients.id],
    }),
    messages: many(whatsappMessages),
  }),
)

export const whatsappMessagesRelations = relations(
  whatsappMessages,
  ({ one }) => ({
    conversation: one(whatsappConversations, {
      fields: [whatsappMessages.conversationId],
      references: [whatsappConversations.id],
    }),
  }),
)

export const whatsappEventsRelations = relations(whatsappEvents, ({ one }) => ({
  instance: one(whatsappInstances, {
    fields: [whatsappEvents.instanceId],
    references: [whatsappInstances.id],
  }),
}))

import { relations, sql } from "drizzle-orm"
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { aiApprovalStatusEnum, aiToolExecutionStatusEnum } from "./enums"
import { authUsers } from "./auth"
import { clients } from "./clients"
import { organizations } from "./organizations"

export const aiAgentSessions = pgTable(
  "ai_agent_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    clientId: uuid("client_id").references(() => clients.id, {
      onDelete: "set null",
    }),
    agentKey: text("agent_key").notNull(),
    channel: text("channel").notNull(),
    status: text("status").notNull().default("ACTIVE"),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  },
  (table) => [
    index("ai_agent_sessions_organization_started_idx").on(
      table.organizationId,
      table.startedAt,
    ),
    index("ai_agent_sessions_client_id_idx").on(table.clientId),
  ],
)

export const aiMemories = pgTable(
  "ai_memories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    clientId: uuid("client_id").references(() => clients.id, {
      onDelete: "cascade",
    }),
    userId: text("user_id").references(() => authUsers.id, {
      onDelete: "cascade",
    }),
    key: text("key").notNull(),
    value: text("value").notNull(),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("ai_memories_organization_client_key_unique")
      .on(table.organizationId, table.clientId, table.key)
      .where(sql`${table.clientId} is not null`),
    uniqueIndex("ai_memories_organization_user_key_unique")
      .on(table.organizationId, table.userId, table.key)
      .where(sql`${table.userId} is not null`),
    index("ai_memories_organization_id_idx").on(table.organizationId),
  ],
)

export const aiApprovals = pgTable(
  "ai_approvals",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    requestedByUserId: text("requested_by_user_id").references(
      () => authUsers.id,
      { onDelete: "set null" },
    ),
    toolName: text("tool_name").notNull(),
    payload: jsonb("payload").$type<Record<string, unknown>>().notNull(),
    status: aiApprovalStatusEnum("status").notNull().default("PENDING"),
    approvedByUserId: text("approved_by_user_id").references(
      () => authUsers.id,
      { onDelete: "set null" },
    ),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  },
  (table) => [
    index("ai_approvals_organization_status_idx").on(
      table.organizationId,
      table.status,
    ),
  ],
)

export const aiToolExecutions = pgTable(
  "ai_tool_executions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    sessionId: uuid("session_id").references(() => aiAgentSessions.id, {
      onDelete: "set null",
    }),
    actorUserId: text("actor_user_id").references(() => authUsers.id, {
      onDelete: "set null",
    }),
    toolName: text("tool_name").notNull(),
    input: jsonb("input").$type<Record<string, unknown>>(),
    output: jsonb("output").$type<Record<string, unknown>>(),
    status: aiToolExecutionStatusEnum("status").notNull().default("PENDING"),
    error: text("error"),
    approvalId: uuid("approval_id").references(() => aiApprovals.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
  },
  (table) => [
    index("ai_tool_executions_organization_status_idx").on(
      table.organizationId,
      table.status,
    ),
    index("ai_tool_executions_organization_created_idx").on(
      table.organizationId,
      table.createdAt,
    ),
    index("ai_tool_executions_session_id_idx").on(table.sessionId),
  ],
)

export const aiAgentSessionsRelations = relations(
  aiAgentSessions,
  ({ one, many }) => ({
    organization: one(organizations, {
      fields: [aiAgentSessions.organizationId],
      references: [organizations.id],
    }),
    client: one(clients, {
      fields: [aiAgentSessions.clientId],
      references: [clients.id],
    }),
    executions: many(aiToolExecutions),
  }),
)

export const aiMemoriesRelations = relations(aiMemories, ({ one }) => ({
  organization: one(organizations, {
    fields: [aiMemories.organizationId],
    references: [organizations.id],
  }),
  client: one(clients, {
    fields: [aiMemories.clientId],
    references: [clients.id],
  }),
}))

export const aiApprovalsRelations = relations(aiApprovals, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [aiApprovals.organizationId],
    references: [organizations.id],
  }),
  executions: many(aiToolExecutions),
}))

export const aiToolExecutionsRelations = relations(
  aiToolExecutions,
  ({ one }) => ({
    organization: one(organizations, {
      fields: [aiToolExecutions.organizationId],
      references: [organizations.id],
    }),
    session: one(aiAgentSessions, {
      fields: [aiToolExecutions.sessionId],
      references: [aiAgentSessions.id],
    }),
    approval: one(aiApprovals, {
      fields: [aiToolExecutions.approvalId],
      references: [aiApprovals.id],
    }),
  }),
)

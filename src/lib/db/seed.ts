import "dotenv/config"
import { randomUUID } from "node:crypto"
import { sql } from "drizzle-orm"
import { db } from "./index"
import * as schema from "./schema"

if (process.env.NODE_ENV === "production") {
  throw new Error("Seed bloqueado em produção")
}

const tables = [
  "ai_tool_executions",
  "ai_approvals",
  "ai_memories",
  "ai_agent_sessions",
  "whatsapp_events",
  "whatsapp_messages",
  "whatsapp_conversations",
  "whatsapp_instances",
  "commission_payment_items",
  "commission_payments",
  "commission_entries",
  "commission_rules",
  "payments",
  "financial_transactions",
  "cash_movements",
  "cash_registers",
  "financial_entries",
  "finance_categories",
  "sale_items",
  "sales",
  "stock_movements",
  "products",
  "appointment_status_history",
  "appointment_items",
  "appointments",
  "client_tags",
  "customer_tags",
  "customer_preferences",
  "clients",
  "professional_schedule_exceptions",
  "working_hours",
  "professional_services",
  "professionals",
  "services",
  "role_permissions",
  "memberships",
  "permissions",
  "roles",
  "organizations",
  "auth_verifications",
  "auth_accounts",
  "auth_sessions",
  "auth_users",
  "audit_logs",
]

const permissionDefinitions = [
  { key: "dashboard:read", name: "Ver dashboard", module: "dashboard" },
  { key: "agenda:read", name: "Ver agenda", module: "agenda" },
  { key: "agenda:write", name: "Gerenciar agenda", module: "agenda" },
  { key: "clients:read", name: "Ver clientes", module: "clients" },
  { key: "clients:write", name: "Gerenciar clientes", module: "clients" },
  {
    key: "professionals:read",
    name: "Ver profissionais",
    module: "professionals",
  },
  {
    key: "professionals:write",
    name: "Gerenciar profissionais",
    module: "professionals",
  },
  { key: "services:read", name: "Ver serviços", module: "services" },
  { key: "services:write", name: "Gerenciar serviços", module: "services" },
  { key: "finance:read", name: "Ver financeiro", module: "finance" },
  { key: "finance:write", name: "Gerenciar financeiro", module: "finance" },
  { key: "commissions:read", name: "Ver comissões", module: "commissions" },
  {
    key: "commissions:write",
    name: "Gerenciar comissões",
    module: "commissions",
  },
  { key: "inventory:read", name: "Ver estoque", module: "inventory" },
  { key: "inventory:write", name: "Gerenciar estoque", module: "inventory" },
  { key: "sales:read", name: "Ver vendas", module: "sales" },
  { key: "sales:write", name: "Gerenciar vendas", module: "sales" },
  { key: "reports:read", name: "Ver relatórios", module: "reports" },
  { key: "whatsapp:read", name: "Ver conversas", module: "whatsapp" },
  { key: "whatsapp:write", name: "Gerenciar WhatsApp", module: "whatsapp" },
  { key: "ai:use", name: "Usar assistente", module: "ai" },
  { key: "ai:approve", name: "Aprovar operações da IA", module: "ai" },
  {
    key: "settings:write",
    name: "Gerenciar configurações",
    module: "settings",
  },
] as const

const rolePermissionMap = {
  OWNER: permissionDefinitions.map((permission) => permission.key),
  ADMIN: permissionDefinitions
    .filter((permission) => permission.key !== "settings:write")
    .map((permission) => permission.key),
  BARBER: [
    "agenda:read",
    "agenda:write",
    "clients:read",
    "services:read",
    "commissions:read",
  ],
} as const

const seedOrganization = async ({
  name,
  slug,
  phone,
  email,
  address,
  description,
}: {
  name: string
  slug: string
  phone: string
  email: string
  address: string
  description: string
}) => {
  const [organization] = await db
    .insert(schema.organizations)
    .values({
      name,
      slug,
      phone,
      email,
      address,
      description,
      timezone: "America/Sao_Paulo",
      currency: "BRL",
    })
    .returning()

  const [ownerRole, adminRole, barberRole] = await db
    .insert(schema.roles)
    .values([
      {
        organizationId: organization.id,
        key: "OWNER",
        name: "Proprietário",
        description: "Acesso completo à organização",
        isSystem: true,
      },
      {
        organizationId: organization.id,
        key: "ADMIN",
        name: "Administrador",
        description: "Gestão operacional da barbearia",
        isSystem: true,
      },
      {
        organizationId: organization.id,
        key: "BARBER",
        name: "Barbeiro",
        description: "Acesso à própria agenda e comissões",
        isSystem: true,
      },
    ])
    .returning()

  const rolesByKey = {
    OWNER: ownerRole,
    ADMIN: adminRole,
    BARBER: barberRole,
  } as const

  const permissions = await db.select().from(schema.permissions)
  const permissionByKey = new Map(
    permissions.map((permission) => [permission.key, permission]),
  )

  const rolePermissionValues = Object.entries(rolePermissionMap).flatMap(
    ([roleKey, permissionKeys]) =>
      permissionKeys.map((permissionKey) => ({
        organizationId: organization.id,
        roleId: rolesByKey[roleKey as keyof typeof rolesByKey].id,
        permissionId: permissionByKey.get(permissionKey)!.id,
      })),
  )

  await db.insert(schema.rolePermissions).values(rolePermissionValues)

  const ownerUser = {
    id: randomUUID(),
    name: `Dono ${name}`,
    email: `owner@${slug}.dev`,
    emailVerified: true,
  }
  const adminUser = {
    id: randomUUID(),
    name: `Admin ${name}`,
    email: `admin@${slug}.dev`,
    emailVerified: true,
  }
  const barberUser = {
    id: randomUUID(),
    name: `Barbeiro ${name}`,
    email: `barber@${slug}.dev`,
    emailVerified: true,
  }

  await db.insert(schema.authUsers).values([ownerUser, adminUser, barberUser])

  await db.insert(schema.memberships).values([
    {
      organizationId: organization.id,
      userId: ownerUser.id,
      roleId: ownerRole.id,
      isActive: true,
    },
    {
      organizationId: organization.id,
      userId: adminUser.id,
      roleId: adminRole.id,
      isActive: true,
    },
    {
      organizationId: organization.id,
      userId: barberUser.id,
      roleId: barberRole.id,
      isActive: true,
    },
  ])

  const [barberOne, barberTwo] = await db
    .insert(schema.professionals)
    .values([
      {
        organizationId: organization.id,
        userId: barberUser.id,
        name: `Rafael ${name}`,
        phone,
        email: barberUser.email,
        bio: "Especialista em cortes clássicos e barba.",
        isActive: true,
      },
      {
        organizationId: organization.id,
        name: `Diego ${name}`,
        phone,
        email: `diego@${slug}.dev`,
        bio: "Especialista em degradê e acabamento.",
        isActive: true,
      },
    ])
    .returning()

  const insertedServices = await db
    .insert(schema.services)
    .values([
      {
        organizationId: organization.id,
        name: "Corte Masculino",
        description: "Corte com máquina, tesoura e finalização.",
        category: "Cabelo",
        price: "60.00",
        durationMinutes: 30,
        isActive: true,
      },
      {
        organizationId: organization.id,
        name: "Barba",
        description: "Barba com toalha quente e navalha.",
        category: "Barba",
        price: "40.00",
        durationMinutes: 30,
        isActive: true,
      },
      {
        organizationId: organization.id,
        name: "Corte + Barba",
        description: "Combo completo de corte e barba.",
        category: "Combo",
        price: "90.00",
        durationMinutes: 60,
        isActive: true,
      },
      {
        organizationId: organization.id,
        name: "Hidratação",
        description: "Hidratação capilar profissional.",
        category: "Cabelo",
        price: "50.00",
        durationMinutes: 30,
        isActive: true,
      },
    ])
    .returning()

  await db.insert(schema.professionalServices).values(
    [barberOne, barberTwo].flatMap((professional) =>
      insertedServices.map((service) => ({
        organizationId: organization.id,
        professionalId: professional.id,
        serviceId: service.id,
        commissionType: "PERCENTAGE" as const,
        commissionValue: "40.00",
      })),
    ),
  )

  await db.insert(schema.workingHours).values(
    [barberOne, barberTwo].flatMap((professional) =>
      [1, 2, 3, 4, 5, 6].map((weekday) => ({
        organizationId: organization.id,
        professionalId: professional.id,
        weekday,
        startTime: "09:00:00",
        endTime: "19:00:00",
        breakStart: "12:00:00",
        breakEnd: "13:00:00",
        isActive: true,
      })),
    ),
  )

  const insertedClients = await db
    .insert(schema.clients)
    .values(
      [
        {
          name: "João Silva",
          phone: "5511999990001",
          email: "joao@example.com",
        },
        {
          name: "Pedro Santos",
          phone: "5511999990002",
          email: "pedro@example.com",
        },
        {
          name: "Lucas Oliveira",
          phone: "5511999990003",
          email: "lucas@example.com",
        },
        {
          name: "Mateus Costa",
          phone: "5511999990004",
          email: "mateus@example.com",
        },
        {
          name: "Gabriel Lima",
          phone: "5511999990005",
          email: "gabriel@example.com",
        },
      ].map((client) => ({
        organizationId: organization.id,
        name: client.name,
        phoneE164: client.phone,
        email: client.email,
        birthDate: new Date("1990-05-10"),
        createdByUserId: ownerUser.id,
      })),
    )
    .returning()

  const now = new Date()
  const tomorrow = new Date(now)
  tomorrow.setDate(now.getDate() + 1)
  tomorrow.setHours(10, 0, 0, 0)

  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  yesterday.setHours(14, 0, 0, 0)

  const createAppointment = async ({
    client,
    professional,
    service,
    startsAt,
    status,
    source,
  }: {
    client: (typeof insertedClients)[number]
    professional: typeof barberOne
    service: (typeof insertedServices)[number]
    startsAt: Date
    status: "CONFIRMED" | "COMPLETED"
    source: "PUBLIC" | "DASHBOARD"
  }) => {
    const endsAt = new Date(
      startsAt.getTime() + service.durationMinutes * 60 * 1000,
    )

    const [appointment] = await db
      .insert(schema.appointments)
      .values({
        organizationId: organization.id,
        clientId: client.id,
        professionalId: professional.id,
        status,
        startsAt,
        endsAt,
        subtotal: service.price,
        discount: "0.00",
        total: service.price,
        source,
        createdByUserId: ownerUser.id,
      })
      .returning()

    const [item] = await db
      .insert(schema.appointmentItems)
      .values({
        organizationId: organization.id,
        appointmentId: appointment.id,
        serviceId: service.id,
        serviceName: service.name,
        durationMinutes: service.durationMinutes,
        price: service.price,
        commissionType: "PERCENTAGE",
        commissionValue: "40.00",
        order: 0,
      })
      .returning()

    await db.insert(schema.appointmentStatusHistory).values({
      organizationId: organization.id,
      appointmentId: appointment.id,
      fromStatus: null,
      toStatus: status,
      changedByUserId: ownerUser.id,
      reason: "Seed demo",
    })

    return { appointment, item }
  }

  const confirmed = await createAppointment({
    client: insertedClients[0],
    professional: barberOne,
    service: insertedServices[0],
    startsAt: tomorrow,
    status: "CONFIRMED",
    source: "PUBLIC",
  })

  const completed = await createAppointment({
    client: insertedClients[1],
    professional: barberTwo,
    service: insertedServices[2],
    startsAt: yesterday,
    status: "COMPLETED",
    source: "DASHBOARD",
  })

  const commissionRules = await db
    .insert(schema.commissionRules)
    .values([
      {
        organizationId: organization.id,
        professionalId: barberOne.id,
        serviceId: null,
        type: "PERCENTAGE",
        value: "40.00",
        isActive: true,
      },
      {
        organizationId: organization.id,
        professionalId: barberTwo.id,
        serviceId: null,
        type: "PERCENTAGE",
        value: "40.00",
        isActive: true,
      },
    ])
    .returning()

  const ruleByProfessional = new Map(
    commissionRules.map((rule) => [rule.professionalId, rule]),
  )

  const commissionEntries = await db
    .insert(schema.commissionEntries)
    .values(
      [confirmed, completed].map(({ appointment, item }) => {
        const rule = ruleByProfessional.get(appointment.professionalId)!
        const amount = (Number(item.price) * 0.4).toFixed(2)
        return {
          organizationId: organization.id,
          appointmentId: appointment.id,
          appointmentItemId: item.id,
          professionalId: appointment.professionalId,
          baseAmount: item.price,
          ruleId: rule.id,
          ruleSnapshot: {
            type: "PERCENTAGE",
            value: "40.00",
            professionalId: appointment.professionalId,
            serviceId: item.serviceId,
          },
          amount,
          status:
            appointment.status === "COMPLETED"
              ? ("PAID" as const)
              : ("PENDING" as const),
          paidAmount: appointment.status === "COMPLETED" ? amount : "0.00",
        }
      }),
    )
    .returning()

  const [commissionPayment] = await db
    .insert(schema.commissionPayments)
    .values({
      organizationId: organization.id,
      professionalId: barberTwo.id,
      amount: commissionEntries[1].amount,
      notes: "Pagamento de comissão do seed",
      createdByUserId: ownerUser.id,
    })
    .returning()

  await db.insert(schema.commissionPaymentItems).values({
    organizationId: organization.id,
    paymentId: commissionPayment.id,
    commissionEntryId: commissionEntries[1].id,
    amount: commissionEntries[1].amount,
  })

  const insertedCategories = await db
    .insert(schema.financeCategories)
    .values([
      { organizationId: organization.id, name: "Serviços", kind: "INCOME" },
      { organizationId: organization.id, name: "Produtos", kind: "INCOME" },
      { organizationId: organization.id, name: "Aluguel", kind: "EXPENSE" },
      { organizationId: organization.id, name: "Energia", kind: "EXPENSE" },
      { organizationId: organization.id, name: "Água", kind: "EXPENSE" },
      { organizationId: organization.id, name: "Internet", kind: "EXPENSE" },
      { organizationId: organization.id, name: "Materiais", kind: "EXPENSE" },
      { organizationId: organization.id, name: "Salários", kind: "EXPENSE" },
      { organizationId: organization.id, name: "Outros", kind: "EXPENSE" },
    ])
    .returning()

  const categoryByKey = new Map(
    insertedCategories.map((category) => [category.name, category]),
  )

  const [cashRegister] = await db
    .insert(schema.cashRegisters)
    .values({
      organizationId: organization.id,
      openedByUserId: ownerUser.id,
      openingAmount: "100.00",
      status: "OPEN",
      notes: "Caixa demo",
    })
    .returning()

  await db.insert(schema.cashMovements).values({
    organizationId: organization.id,
    cashRegisterId: cashRegister.id,
    type: "OPENING",
    amount: "100.00",
    description: "Abertura de caixa",
    createdByUserId: ownerUser.id,
  })

  const [servicePayment] = await db
    .insert(schema.payments)
    .values({
      organizationId: organization.id,
      amount: completed.appointment.total,
      method: "PIX",
      status: "PAID",
      paidAt: completed.appointment.startsAt,
      appointmentId: completed.appointment.id,
    })
    .returning()

  await db.insert(schema.financialTransactions).values([
    {
      organizationId: organization.id,
      type: "INCOME",
      status: "COMPLETED",
      description: `Atendimento ${completed.item.serviceName}`,
      amount: completed.appointment.total,
      paidAt: completed.appointment.startsAt,
      categoryId: categoryByKey.get("Serviços")!.id,
      paymentId: servicePayment.id,
      appointmentId: completed.appointment.id,
      cashRegisterId: cashRegister.id,
      createdByUserId: ownerUser.id,
    },
    {
      organizationId: organization.id,
      type: "EXPENSE",
      status: "COMPLETED",
      description: "Compra de materiais",
      amount: "120.00",
      paidAt: yesterday,
      categoryId: categoryByKey.get("Materiais")!.id,
      cashRegisterId: cashRegister.id,
      createdByUserId: ownerUser.id,
    },
  ])

  await db.insert(schema.cashMovements).values([
    {
      organizationId: organization.id,
      cashRegisterId: cashRegister.id,
      type: "SERVICE",
      amount: completed.appointment.total,
      description: "Recebimento de atendimento",
      referenceType: "appointment",
      referenceId: completed.appointment.id,
      createdByUserId: ownerUser.id,
    },
    {
      organizationId: organization.id,
      cashRegisterId: cashRegister.id,
      type: "EXPENSE",
      amount: "120.00",
      description: "Compra de materiais",
      createdByUserId: ownerUser.id,
    },
  ])

  const nextMonth = new Date(now)
  nextMonth.setMonth(now.getMonth() + 1)
  nextMonth.setDate(5)

  await db.insert(schema.financialEntries).values({
    organizationId: organization.id,
    type: "PAYABLE",
    status: "OPEN",
    description: "Aluguel do próximo mês",
    amount: "1800.00",
    paidAmount: "0.00",
    dueDate: nextMonth,
    categoryId: categoryByKey.get("Aluguel")!.id,
    notes: "Conta demo",
  })

  const insertedProducts = await db
    .insert(schema.products)
    .values([
      {
        organizationId: organization.id,
        name: "Pomada Modeladora",
        description: "Pomada de fixação forte",
        sku: `${slug.toUpperCase()}-POM-001`,
        barcode: `789${slug.length}000000001`,
        salePrice: "45.00",
        costPrice: "22.00",
        quantity: 9,
        minimumStock: 5,
        unit: "un",
        isActive: true,
      },
      {
        organizationId: organization.id,
        name: "Shampoo Anticaspa",
        description: "Shampoo profissional",
        sku: `${slug.toUpperCase()}-SHA-001`,
        barcode: `789${slug.length}000000002`,
        salePrice: "35.00",
        costPrice: "18.00",
        quantity: 10,
        minimumStock: 4,
        unit: "un",
        isActive: true,
      },
      {
        organizationId: organization.id,
        name: "Óleo para Barba",
        description: "Óleo hidratante",
        sku: `${slug.toUpperCase()}-OLE-001`,
        barcode: `789${slug.length}000000003`,
        salePrice: "30.00",
        costPrice: "12.00",
        quantity: 3,
        minimumStock: 5,
        unit: "un",
        isActive: true,
      },
    ])
    .returning()

  await db.insert(schema.stockMovements).values([
    {
      organizationId: organization.id,
      productId: insertedProducts[0].id,
      type: "PURCHASE",
      quantity: 10,
      unitCost: "22.00",
      notes: "Entrada inicial",
      createdByUserId: ownerUser.id,
    },
    {
      organizationId: organization.id,
      productId: insertedProducts[0].id,
      type: "SALE",
      quantity: -1,
      unitCost: "22.00",
      referenceType: "sale",
      referenceId: "seed-sale",
      notes: "Venda demo",
      createdByUserId: ownerUser.id,
    },
    {
      organizationId: organization.id,
      productId: insertedProducts[1].id,
      type: "PURCHASE",
      quantity: 10,
      unitCost: "18.00",
      notes: "Entrada inicial",
      createdByUserId: ownerUser.id,
    },
    {
      organizationId: organization.id,
      productId: insertedProducts[2].id,
      type: "PURCHASE",
      quantity: 3,
      unitCost: "12.00",
      notes: "Entrada inicial",
      createdByUserId: ownerUser.id,
    },
  ])

  const [sale] = await db
    .insert(schema.sales)
    .values({
      organizationId: organization.id,
      clientId: insertedClients[2].id,
      status: "COMPLETED",
      subtotal: "45.00",
      discount: "0.00",
      total: "45.00",
      soldAt: yesterday,
      createdByUserId: ownerUser.id,
    })
    .returning()

  await db.insert(schema.saleItems).values({
    organizationId: organization.id,
    saleId: sale.id,
    productId: insertedProducts[0].id,
    productName: insertedProducts[0].name,
    quantity: 1,
    unitPrice: insertedProducts[0].salePrice,
    total: "45.00",
  })

  const [salePayment] = await db
    .insert(schema.payments)
    .values({
      organizationId: organization.id,
      amount: sale.total,
      method: "CASH",
      status: "PAID",
      paidAt: yesterday,
      saleId: sale.id,
    })
    .returning()

  await db.insert(schema.financialTransactions).values({
    organizationId: organization.id,
    type: "INCOME",
    status: "COMPLETED",
    description: "Venda de produto",
    amount: sale.total,
    paidAt: yesterday,
    categoryId: categoryByKey.get("Produtos")!.id,
    paymentId: salePayment.id,
    saleId: sale.id,
    cashRegisterId: cashRegister.id,
    createdByUserId: ownerUser.id,
  })

  await db.insert(schema.cashMovements).values({
    organizationId: organization.id,
    cashRegisterId: cashRegister.id,
    type: "SALE",
    amount: sale.total,
    description: "Venda de produto",
    referenceType: "sale",
    referenceId: sale.id,
    createdByUserId: ownerUser.id,
  })

  const [whatsappInstance] = await db
    .insert(schema.whatsappInstances)
    .values({
      organizationId: organization.id,
      provider: "evolution",
      instanceName: `${slug}-demo`,
      status: "DISCONNECTED",
    })
    .returning()

  const [conversation] = await db
    .insert(schema.whatsappConversations)
    .values({
      organizationId: organization.id,
      instanceId: whatsappInstance.id,
      clientId: insertedClients[3].id,
      status: "BOT_ACTIVE",
      lastMessageAt: now,
    })
    .returning()

  await db.insert(schema.whatsappMessages).values([
    {
      organizationId: organization.id,
      conversationId: conversation.id,
      providerMessageId: `${slug}-inbound-1`,
      direction: "INBOUND",
      status: "DELIVERED",
      type: "text",
      content: "Quero agendar um corte amanhã",
      sentAt: now,
    },
    {
      organizationId: organization.id,
      conversationId: conversation.id,
      providerMessageId: `${slug}-outbound-1`,
      direction: "OUTBOUND",
      status: "SENT",
      type: "text",
      content: "Claro! Tenho 10:00 com o Rafael. Posso confirmar?",
      sentAt: now,
    },
  ])

  const [aiSession] = await db
    .insert(schema.aiAgentSessions)
    .values({
      organizationId: organization.id,
      clientId: insertedClients[3].id,
      agentKey: "customer-service",
      channel: "whatsapp",
      status: "ACTIVE",
    })
    .returning()

  await db.insert(schema.aiMemories).values({
    organizationId: organization.id,
    clientId: insertedClients[3].id,
    key: "preferred_professional",
    value: barberOne.name,
    metadata: { source: "seed" },
  })

  await db.insert(schema.aiToolExecutions).values({
    organizationId: organization.id,
    sessionId: aiSession.id,
    toolName: "getAvailableSlots",
    input: { professionalId: barberOne.id, date: tomorrow.toISOString() },
    output: { slots: ["10:00", "10:30", "11:00"] },
    status: "EXECUTED",
    completedAt: now,
  })

  await db.insert(schema.auditLogs).values({
    organizationId: organization.id,
    actorType: "SYSTEM",
    action: "seed.demo",
    entityType: "organization",
    entityId: organization.id,
    metadata: { slug },
  })

  return { organization, barberOne, barberTwo, insertedServices }
}

const main = async () => {
  await db.execute(
    sql.raw(
      `TRUNCATE TABLE ${tables.map((table) => `"${table}"`).join(", ")} RESTART IDENTITY CASCADE`,
    ),
  )

  await db.insert(schema.permissions).values(
    permissionDefinitions.map((permission) => ({
      key: permission.key,
      name: permission.name,
      module: permission.module,
    })),
  )

  const alpha = await seedOrganization({
    name: "Barbearia Alpha",
    slug: "alpha",
    phone: "5511988880001",
    email: "contato@alpha.dev",
    address: "Rua Augusta, 100 - São Paulo, SP",
    description:
      "Barbearia moderna com atendimento personalizado, ambiente climatizado e profissionais especializados.",
  })

  const beta = await seedOrganization({
    name: "Barbearia Beta",
    slug: "beta",
    phone: "5511988880002",
    email: "contato@beta.dev",
    address: "Av. Paulista, 200 - São Paulo, SP",
    description:
      "Especializada em cortes clássicos, barba e experiência premium para nossos clientes.",
  })

  console.log("Seed concluído:")
  console.log(`- ${alpha.organization.name} (${alpha.organization.slug})`)
  console.log(`- ${beta.organization.name} (${beta.organization.slug})`)
}

main()
  .catch((error) => {
    console.error("Falha no seed:", error)
    process.exitCode = 1
  })
  .finally(async () => {
    await db.$client.end()
  })

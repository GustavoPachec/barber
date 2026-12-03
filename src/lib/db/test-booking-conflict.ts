import "dotenv/config"
import { and, eq, isNull } from "drizzle-orm"
import { client, db } from "./index"
import {
  appointments,
  clients,
  organizations,
  professionals,
  services,
} from "./schema"

const main = async () => {
  const [organization] = await db
    .select({ id: organizations.id })
    .from(organizations)
    .where(
      and(eq(organizations.slug, "alpha"), isNull(organizations.deletedAt)),
    )
    .limit(1)

  if (!organization) {
    throw new Error("Organização alpha não encontrada. Rode o seed.")
  }

  const [professional] = await db
    .select({ id: professionals.id })
    .from(professionals)
    .where(
      and(
        eq(professionals.organizationId, organization.id),
        eq(professionals.isActive, true),
        isNull(professionals.deletedAt),
      ),
    )
    .limit(1)

  const [service] = await db
    .select({ id: services.id })
    .from(services)
    .where(
      and(
        eq(services.organizationId, organization.id),
        eq(services.isActive, true),
        isNull(services.deletedAt),
      ),
    )
    .limit(1)

  const [bookingClient] = await db
    .select({ id: clients.id })
    .from(clients)
    .where(
      and(
        eq(clients.organizationId, organization.id),
        isNull(clients.deletedAt),
      ),
    )
    .limit(1)

  if (!professional || !service || !bookingClient) {
    throw new Error("Seed incompleto para testar conflito de agenda.")
  }

  const startsAt = new Date()
  startsAt.setDate(startsAt.getDate() + 400)
  startsAt.setHours(10, 0, 0, 0)
  const endsAt = new Date(startsAt.getTime() + 30 * 60 * 1000)

  const values = {
    organizationId: organization.id,
    clientId: bookingClient.id,
    professionalId: professional.id,
    status: "CONFIRMED" as const,
    startsAt,
    endsAt,
    subtotal: "60.00",
    discount: "0.00",
    total: "60.00",
    source: "DASHBOARD" as const,
  }

  const results = await Promise.allSettled([
    db.insert(appointments).values(values).returning({ id: appointments.id }),
    db.insert(appointments).values(values).returning({ id: appointments.id }),
  ])

  const createdIds = results.flatMap((result) =>
    result.status === "fulfilled"
      ? result.value.map((appointment) => appointment.id)
      : [],
  )
  const failures = results.filter((result) => result.status === "rejected")

  try {
    if (createdIds.length !== 1 || failures.length !== 1) {
      throw new Error(
        `Esperado 1 sucesso e 1 conflito, recebido ${createdIds.length} sucesso(s) e ${failures.length} falha(s).`,
      )
    }

    const failure = failures[0]

    if (failure.status !== "rejected") {
      throw new Error("Falha inesperada no teste.")
    }

    const reason = failure.reason as {
      code?: string
      cause?: { code?: string }
    }
    const code = reason?.code ?? reason?.cause?.code

    if (code !== "23P01") {
      console.dir(failure.reason, { depth: 5 })
      throw new Error(`Código de erro inesperado: ${code ?? "desconhecido"}`)
    }

    console.log("Conflito de agenda validado: 1 reserva criada, 1 bloqueada.")
  } finally {
    if (createdIds.length > 0) {
      await db
        .delete(appointments)
        .where(
          and(
            eq(appointments.organizationId, organization.id),
            eq(appointments.professionalId, professional.id),
            eq(appointments.startsAt, startsAt),
          ),
        )
    }
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await client.end()
  })

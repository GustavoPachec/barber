import { and, asc, desc, eq, ilike, isNull, or } from "drizzle-orm"
import { db } from "@/src/lib/db"
import {
  appointmentItems,
  appointments,
  clients,
  professionals,
} from "@/src/lib/db/schema"

export const listClients = async (organizationId: string, search?: string) => {
  const normalizedSearch = search?.trim()

  return db
    .select()
    .from(clients)
    .where(
      and(
        eq(clients.organizationId, organizationId),
        isNull(clients.deletedAt),
        normalizedSearch
          ? or(
              ilike(clients.name, `%${normalizedSearch}%`),
              ilike(clients.phoneE164, `%${normalizedSearch}%`),
              ilike(clients.email, `%${normalizedSearch}%`),
            )
          : undefined,
      ),
    )
    .orderBy(asc(clients.name))
}

export const getClient = async (organizationId: string, clientId: string) => {
  const [client] = await db
    .select()
    .from(clients)
    .where(
      and(
        eq(clients.id, clientId),
        eq(clients.organizationId, organizationId),
        isNull(clients.deletedAt),
      ),
    )
    .limit(1)

  return client ?? null
}

export const getClientAppointments = async (
  organizationId: string,
  clientId: string,
) => {
  const rows = await db
    .select({
      appointmentId: appointments.id,
      startsAt: appointments.startsAt,
      status: appointments.status,
      total: appointments.total,
      professionalName: professionals.name,
      serviceName: appointmentItems.serviceName,
      itemOrder: appointmentItems.order,
    })
    .from(appointments)
    .innerJoin(professionals, eq(appointments.professionalId, professionals.id))
    .leftJoin(
      appointmentItems,
      eq(appointmentItems.appointmentId, appointments.id),
    )
    .where(
      and(
        eq(appointments.organizationId, organizationId),
        eq(appointments.clientId, clientId),
      ),
    )
    .orderBy(desc(appointments.startsAt), asc(appointmentItems.order))

  const grouped = new Map<
    string,
    {
      id: string
      startsAt: Date
      status: string
      total: string
      professionalName: string
      services: string[]
    }
  >()

  for (const row of rows) {
    const current = grouped.get(row.appointmentId)

    if (!current) {
      grouped.set(row.appointmentId, {
        id: row.appointmentId,
        startsAt: row.startsAt,
        status: row.status,
        total: row.total,
        professionalName: row.professionalName,
        services: row.serviceName ? [row.serviceName] : [],
      })
      continue
    }

    if (row.serviceName) {
      current.services.push(row.serviceName)
    }
  }

  return Array.from(grouped.values())
}

import { and, asc, desc, eq, gte, lte } from "drizzle-orm"
import { db } from "@/src/lib/db"
import {
  appointmentItems,
  appointmentStatusHistory,
  appointments,
  clients,
  professionals,
} from "@/src/lib/db/schema"

export const listAppointmentsByDate = async (
  organizationId: string,
  date: string,
) => {
  const dayStart = new Date(`${date}T00:00:00`)
  const dayEnd = new Date(`${date}T23:59:59.999`)

  const rows = await db
    .select({
      appointmentId: appointments.id,
      startsAt: appointments.startsAt,
      endsAt: appointments.endsAt,
      status: appointments.status,
      total: appointments.total,
      notes: appointments.notes,
      clientId: clients.id,
      clientName: clients.name,
      clientPhone: clients.phoneE164,
      professionalId: professionals.id,
      professionalName: professionals.name,
      serviceName: appointmentItems.serviceName,
      itemOrder: appointmentItems.order,
    })
    .from(appointments)
    .innerJoin(clients, eq(appointments.clientId, clients.id))
    .innerJoin(professionals, eq(appointments.professionalId, professionals.id))
    .leftJoin(
      appointmentItems,
      eq(appointmentItems.appointmentId, appointments.id),
    )
    .where(
      and(
        eq(appointments.organizationId, organizationId),
        gte(appointments.startsAt, dayStart),
        lte(appointments.startsAt, dayEnd),
      ),
    )
    .orderBy(asc(appointments.startsAt), asc(appointmentItems.order))

  const grouped = new Map<
    string,
    {
      id: string
      startsAt: Date
      endsAt: Date
      status: string
      total: string
      notes: string | null
      clientId: string
      clientName: string
      clientPhone: string
      professionalId: string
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
        endsAt: row.endsAt,
        status: row.status,
        total: row.total,
        notes: row.notes,
        clientId: row.clientId,
        clientName: row.clientName,
        clientPhone: row.clientPhone,
        professionalId: row.professionalId,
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

export const getAppointment = async (
  organizationId: string,
  appointmentId: string,
) => {
  const [appointment] = await db
    .select({
      appointment: appointments,
      client: clients,
      professional: professionals,
    })
    .from(appointments)
    .innerJoin(clients, eq(appointments.clientId, clients.id))
    .innerJoin(professionals, eq(appointments.professionalId, professionals.id))
    .where(
      and(
        eq(appointments.id, appointmentId),
        eq(appointments.organizationId, organizationId),
      ),
    )
    .limit(1)

  if (!appointment) {
    return null
  }

  const [items, history] = await Promise.all([
    db
      .select()
      .from(appointmentItems)
      .where(eq(appointmentItems.appointmentId, appointmentId))
      .orderBy(asc(appointmentItems.order)),
    db
      .select()
      .from(appointmentStatusHistory)
      .where(eq(appointmentStatusHistory.appointmentId, appointmentId))
      .orderBy(desc(appointmentStatusHistory.createdAt)),
  ])

  return {
    ...appointment,
    items,
    history,
  }
}

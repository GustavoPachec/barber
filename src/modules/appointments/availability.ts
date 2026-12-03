import { and, asc, eq, gte, inArray, isNull, lte, ne } from "drizzle-orm"
import { db } from "@/src/lib/db"
import {
  appointments,
  professionalScheduleExceptions,
  professionalServices,
  professionals,
  services,
  workingHours,
} from "@/src/lib/db/schema"

const ACTIVE_STATUSES = ["PENDING", "CONFIRMED", "IN_PROGRESS"] as const
const SLOT_STEP_MINUTES = 30

export interface AppointmentServiceItem {
  serviceId: string
  name: string
  durationMinutes: number
  price: string
  commissionType: "PERCENTAGE" | "FIXED" | null
  commissionValue: string | null
  order: number
}

const timeToMinutes = (time: string) => {
  const [hours, minutes] = time.slice(0, 5).split(":").map(Number)
  return hours * 60 + minutes
}

const minutesToTime = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60
  return `${String(hours).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`
}

const toDateAt = (date: string, time: string) => new Date(`${date}T${time}:00`)

export const getAppointmentServiceItems = async ({
  organizationId,
  professionalId,
  serviceIds,
}: {
  organizationId: string
  professionalId: string
  serviceIds: string[]
}) => {
  const uniqueServiceIds = Array.from(new Set(serviceIds))

  const rows = await db
    .select({
      service: services,
      override: professionalServices,
    })
    .from(services)
    .leftJoin(
      professionalServices,
      and(
        eq(professionalServices.serviceId, services.id),
        eq(professionalServices.professionalId, professionalId),
      ),
    )
    .where(
      and(
        eq(services.organizationId, organizationId),
        inArray(services.id, uniqueServiceIds),
        eq(services.isActive, true),
        isNull(services.deletedAt),
      ),
    )

  if (rows.length !== uniqueServiceIds.length) {
    throw new Error("Um ou mais serviços não estão disponíveis.")
  }

  return uniqueServiceIds.map((serviceId, index) => {
    const row = rows.find((item) => item.service.id === serviceId)

    if (!row || !row.override) {
      throw new Error("Profissional não habilitado para um dos serviços.")
    }

    return {
      serviceId: row.service.id,
      name: row.service.name,
      durationMinutes:
        row.override.customDurationMinutes ?? row.service.durationMinutes,
      price: row.override.customPrice ?? row.service.price,
      commissionType: row.override.commissionType,
      commissionValue: row.override.commissionValue,
      order: index,
    } satisfies AppointmentServiceItem
  })
}

export const getAvailability = async ({
  organizationId,
  professionalId,
  serviceIds,
  date,
  excludeAppointmentId,
  includePast = false,
}: {
  organizationId: string
  professionalId: string
  serviceIds: string[]
  date: string
  excludeAppointmentId?: string
  includePast?: boolean
}) => {
  const items = await getAppointmentServiceItems({
    organizationId,
    professionalId,
    serviceIds,
  })
  const totalDuration = items.reduce(
    (total, item) => total + item.durationMinutes,
    0,
  )

  const [professional] = await db
    .select()
    .from(professionals)
    .where(
      and(
        eq(professionals.id, professionalId),
        eq(professionals.organizationId, organizationId),
        eq(professionals.isActive, true),
        isNull(professionals.deletedAt),
      ),
    )
    .limit(1)

  if (!professional) {
    return { slots: [], totalDuration, items }
  }

  const dateObject = new Date(`${date}T12:00:00`)
  const weekday = dateObject.getDay()

  const [exception] = await db
    .select()
    .from(professionalScheduleExceptions)
    .where(
      and(
        eq(professionalScheduleExceptions.organizationId, organizationId),
        eq(professionalScheduleExceptions.professionalId, professionalId),
        eq(professionalScheduleExceptions.date, dateObject),
      ),
    )
    .limit(1)

  if (exception && !exception.isAvailable) {
    return { slots: [], totalDuration, items }
  }

  let startTime: string
  let endTime: string
  let breakStart: string | null = null
  let breakEnd: string | null = null

  if (exception?.startTime && exception?.endTime) {
    startTime = exception.startTime
    endTime = exception.endTime
  } else {
    const [hours] = await db
      .select()
      .from(workingHours)
      .where(
        and(
          eq(workingHours.organizationId, organizationId),
          eq(workingHours.professionalId, professionalId),
          eq(workingHours.weekday, weekday),
          eq(workingHours.isActive, true),
        ),
      )
      .orderBy(asc(workingHours.startTime))
      .limit(1)

    if (!hours) {
      return { slots: [], totalDuration, items }
    }

    startTime = hours.startTime
    endTime = hours.endTime
    breakStart = hours.breakStart
    breakEnd = hours.breakEnd
  }

  const startMinutes = timeToMinutes(startTime)
  const endMinutes = timeToMinutes(endTime)
  const breakStartMinutes = breakStart ? timeToMinutes(breakStart) : null
  const breakEndMinutes = breakEnd ? timeToMinutes(breakEnd) : null

  const dayStart = new Date(`${date}T00:00:00`)
  const dayEnd = new Date(`${date}T23:59:59.999`)

  const dayAppointments = await db
    .select({
      startsAt: appointments.startsAt,
      endsAt: appointments.endsAt,
    })
    .from(appointments)
    .where(
      and(
        eq(appointments.organizationId, organizationId),
        eq(appointments.professionalId, professionalId),
        inArray(appointments.status, [...ACTIVE_STATUSES]),
        gte(appointments.startsAt, dayStart),
        lte(appointments.startsAt, dayEnd),
        excludeAppointmentId
          ? ne(appointments.id, excludeAppointmentId)
          : undefined,
      ),
    )

  const now = new Date()
  const slots: string[] = []

  for (
    let start = startMinutes;
    start + totalDuration <= endMinutes;
    start += SLOT_STEP_MINUTES
  ) {
    const end = start + totalDuration

    if (
      breakStartMinutes !== null &&
      breakEndMinutes !== null &&
      start < breakEndMinutes &&
      end > breakStartMinutes
    ) {
      continue
    }

    const slotStart = toDateAt(date, minutesToTime(start))
    const slotEnd = toDateAt(date, minutesToTime(end))

    if (!includePast && slotStart <= now) {
      continue
    }

    const hasConflict = dayAppointments.some(
      (appointment) =>
        slotStart < appointment.endsAt && slotEnd > appointment.startsAt,
    )

    if (hasConflict) {
      continue
    }

    slots.push(minutesToTime(start))
  }

  return { slots, totalDuration, items }
}

"use server"

import { and, asc, eq, isNull, sql } from "drizzle-orm"
import { format, isToday } from "date-fns"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import {
  assertPermission,
  hasPermission,
  requireOrganizationContext,
} from "@/src/lib/auth/session"
import { db } from "@/src/lib/db"
import {
  appointmentItems,
  appointmentStatusHistory,
  appointments,
  clients,
  commissionEntries,
} from "@/src/lib/db/schema"
import { getAppointmentServiceItems, getAvailability } from "./availability"
import {
  addServicesSchema,
  availabilitySchema,
  statusUpdateSchema,
  walkInFormSchema,
} from "./schema"

const allowedTransitions: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED", "NO_SHOW", "EXPIRED"],
  CONFIRMED: ["IN_PROGRESS", "COMPLETED", "CANCELLED", "NO_SHOW"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
  NO_SHOW: [],
  EXPIRED: [],
}

const activeAppointmentStatuses = ["PENDING", "CONFIRMED", "IN_PROGRESS"]

const isConflictError = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: string }).code === "23P01"

const getServiceIds = (formData: FormData) =>
  formData
    .getAll("serviceIds")
    .filter((value): value is string => typeof value === "string")

const getOptionalString = (formData: FormData, key: string) => {
  const value = formData.get(key)
  return typeof value === "string" && value.length > 0 ? value : undefined
}

export const getAvailableSlotsForOrgAction = async (input: {
  professionalId: string
  serviceIds: string[]
  date: string
}) => {
  const { session, membership } = await requireOrganizationContext()
  const canRead = await hasPermission(
    session.user.id,
    membership.organizationId,
    "agenda:read",
  )

  if (!canRead) {
    return { slots: [], error: "Sem permissão para consultar a agenda." }
  }

  const parsed = availabilitySchema.safeParse({
    ...input,
    organizationSlug: undefined,
  })

  if (!parsed.success) {
    return {
      slots: [],
      error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    }
  }

  try {
    const availability = await getAvailability({
      organizationId: membership.organizationId,
      professionalId: parsed.data.professionalId,
      serviceIds: parsed.data.serviceIds,
      date: parsed.data.date,
    })

    return {
      slots: availability.slots,
      totalDuration: availability.totalDuration,
    }
  } catch (error) {
    console.error(error)
    return {
      slots: [],
      error:
        error instanceof Error
          ? error.message
          : "Não foi possível consultar horários.",
    }
  }
}

const resolveWalkInClient = async ({
  organizationId,
  clientId,
  clientName,
  clientPhone,
  clientEmail,
}: {
  organizationId: string
  clientId?: string
  clientName: string
  clientPhone: string
  clientEmail: string
}) => {
  if (clientId) {
    const [client] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(
        and(
          eq(clients.id, clientId),
          eq(clients.organizationId, organizationId),
          isNull(clients.deletedAt),
        ),
      )
      .limit(1)

    return client?.id ?? null
  }

  const phoneE164 = clientPhone.replace(/\D/g, "")

  if (clientName.trim().length === 0 || phoneE164.length < 10) {
    return null
  }

  const [existingClient] = await db
    .select({ id: clients.id })
    .from(clients)
    .where(
      and(
        eq(clients.organizationId, organizationId),
        eq(clients.phoneE164, phoneE164),
        isNull(clients.deletedAt),
      ),
    )
    .limit(1)

  if (existingClient) {
    return existingClient.id
  }

  try {
    const [newClient] = await db
      .insert(clients)
      .values({
        organizationId,
        name: clientName.trim(),
        phoneE164,
        email: clientEmail || null,
      })
      .returning({ id: clients.id })

    return newClient.id
  } catch (error) {
    console.error(error)

    const [raceClient] = await db
      .select({ id: clients.id })
      .from(clients)
      .where(
        and(
          eq(clients.organizationId, organizationId),
          eq(clients.phoneE164, phoneE164),
          isNull(clients.deletedAt),
        ),
      )
      .limit(1)

    return raceClient?.id ?? null
  }
}

export const createWalkInAppointmentAction = async (formData: FormData) => {
  const { session, membership } = await requireOrganizationContext()
  await assertPermission(
    session.user.id,
    membership.organizationId,
    "agenda:write",
  )

  const parsed = walkInFormSchema.safeParse({
    clientId: getOptionalString(formData, "clientId"),
    clientName: formData.get("clientName"),
    clientPhone: formData.get("clientPhone"),
    clientEmail: formData.get("clientEmail"),
    professionalId: formData.get("professionalId"),
    serviceIds: getServiceIds(formData),
    date: formData.get("date"),
    time: formData.get("time"),
    notes: formData.get("notes"),
  })

  if (!parsed.success) {
    redirect(`/painel/${membership.organizationSlug}/agenda/balcao?error=invalid`)
  }

  const today = format(new Date(), "yyyy-MM-dd")

  if (parsed.data.date !== today) {
    redirect(`/painel/${membership.organizationSlug}/agenda/balcao?error=today`)
  }

  const clientId = await resolveWalkInClient({
    organizationId: membership.organizationId,
    clientId: parsed.data.clientId,
    clientName: parsed.data.clientName,
    clientPhone: parsed.data.clientPhone,
    clientEmail: parsed.data.clientEmail,
  })

  if (!clientId) {
    redirect(`/painel/${membership.organizationSlug}/agenda/balcao?error=client`)
  }

  const { professionalId, serviceIds, date, time, notes } = parsed.data

  const availability = await getAvailability({
    organizationId: membership.organizationId,
    professionalId,
    serviceIds,
    date,
  }).catch((error) => {
    console.error(error)
    return null
  })

  if (!availability) {
    redirect(`/painel/${membership.organizationSlug}/agenda/balcao?error=invalid`)
  }

  if (!availability.slots.includes(time)) {
    redirect(`/painel/${membership.organizationSlug}/agenda/balcao?error=slot`)
  }

  const items = availability.items
  const totalDuration = availability.totalDuration
  const total = items
    .reduce((sum, item) => sum + Number(item.price), 0)
    .toFixed(2)
  const startsAt = new Date(`${date}T${time}:00`)
  const endsAt = new Date(startsAt.getTime() + totalDuration * 60 * 1000)

  try {
    await db.transaction(async (tx) => {
      const [appointment] = await tx
        .insert(appointments)
        .values({
          organizationId: membership.organizationId,
          clientId,
          professionalId,
          status: "CONFIRMED",
          startsAt,
          endsAt,
          subtotal: total,
          discount: "0.00",
          total,
          notes: notes || null,
          source: "DASHBOARD",
          createdByUserId: session.user.id,
        })
        .returning()

      await tx.insert(appointmentItems).values(
        items.map((item) => ({
          organizationId: membership.organizationId,
          appointmentId: appointment.id,
          serviceId: item.serviceId,
          serviceName: item.name,
          durationMinutes: item.durationMinutes,
          price: item.price,
          commissionType: item.commissionType ?? "PERCENTAGE",
          commissionValue: item.commissionValue ?? "40.00",
          order: item.order,
        })),
      )

      await tx.insert(appointmentStatusHistory).values({
        organizationId: membership.organizationId,
        appointmentId: appointment.id,
        fromStatus: null,
        toStatus: "CONFIRMED",
        changedByUserId: session.user.id,
        reason: "Atendimento de balcão",
      })
    })
  } catch (error) {
    console.error(error)

    if (isConflictError(error)) {
      redirect(`/painel/${membership.organizationSlug}/agenda/balcao?error=conflict`)
    }

    redirect(`/painel/${membership.organizationSlug}/agenda/balcao?error=unknown`)
  }

  revalidatePath(`/painel/${membership.organizationSlug}/agenda`)
  revalidatePath(`/painel/${membership.organizationSlug}/dashboard`)
  redirect(`/painel/${membership.organizationSlug}/agenda?date=${date}`)
}

export const addServicesToAppointmentAction = async (formData: FormData) => {
  const { session, membership } = await requireOrganizationContext()
  await assertPermission(
    session.user.id,
    membership.organizationId,
    "agenda:write",
  )

  const parsed = addServicesSchema.safeParse({
    appointmentId: formData.get("appointmentId"),
    serviceIds: getServiceIds(formData),
  })

  if (!parsed.success) {
    redirect(`/painel/${membership.organizationSlug}/agenda?error=invalid`)
  }

  const { appointmentId, serviceIds } = parsed.data

  const [appointment] = await db
    .select()
    .from(appointments)
    .where(
      and(
        eq(appointments.id, appointmentId),
        eq(appointments.organizationId, membership.organizationId),
      ),
    )
    .limit(1)

  if (!appointment) {
    redirect(`/painel/${membership.organizationSlug}/agenda?error=not-found`)
  }

  if (!isToday(appointment.startsAt)) {
    redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}?error=today`)
  }

  if (!activeAppointmentStatuses.includes(appointment.status)) {
    redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}?error=status`)
  }

  const existingItems = await db
    .select()
    .from(appointmentItems)
    .where(eq(appointmentItems.appointmentId, appointmentId))
    .orderBy(asc(appointmentItems.order))

  const existingServiceIds = new Set(
    existingItems.map((item) => item.serviceId),
  )
  const newServiceIds = serviceIds.filter(
    (serviceId) => !existingServiceIds.has(serviceId),
  )

  if (newServiceIds.length === 0) {
    redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}?error=duplicate`)
  }

  const newItems = await getAppointmentServiceItems({
    organizationId: membership.organizationId,
    professionalId: appointment.professionalId,
    serviceIds: newServiceIds,
  }).catch((error) => {
    console.error(error)
    return null
  })

  if (!newItems) {
    redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}?error=invalid`)
  }

  const combinedServiceIds = [
    ...existingItems.map((item) => item.serviceId),
    ...newItems.map((item) => item.serviceId),
  ]
  const date = format(appointment.startsAt, "yyyy-MM-dd")

  const availability = await getAvailability({
    organizationId: membership.organizationId,
    professionalId: appointment.professionalId,
    serviceIds: combinedServiceIds,
    date,
    excludeAppointmentId: appointmentId,
    includePast: true,
  }).catch((error) => {
    console.error(error)
    return null
  })

  if (!availability) {
    redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}?error=invalid`)
  }

  if (!availability.slots.includes(format(appointment.startsAt, "HH:mm"))) {
    redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}?error=slot`)
  }

  const addedTotal = newItems.reduce((sum, item) => sum + Number(item.price), 0)
  const total = (Number(appointment.total) + addedTotal).toFixed(2)
  const endsAt = new Date(
    appointment.startsAt.getTime() + availability.totalDuration * 60 * 1000,
  )

  try {
    await db.transaction(async (tx) => {
      await tx.insert(appointmentItems).values(
        newItems.map((item, index) => ({
          organizationId: membership.organizationId,
          appointmentId,
          serviceId: item.serviceId,
          serviceName: item.name,
          durationMinutes: item.durationMinutes,
          price: item.price,
          commissionType: item.commissionType ?? "PERCENTAGE",
          commissionValue: item.commissionValue ?? "40.00",
          order: existingItems.length + index,
        })),
      )

      await tx
        .update(appointments)
        .set({
          endsAt,
          subtotal: total,
          total,
          updatedAt: new Date(),
        })
        .where(eq(appointments.id, appointmentId))
    })
  } catch (error) {
    console.error(error)

    if (isConflictError(error)) {
      redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}?error=conflict`)
    }

    redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}?error=unknown`)
  }

  revalidatePath(`/painel/${membership.organizationSlug}/agenda`)
  revalidatePath(`/painel/${membership.organizationSlug}/agenda/${appointmentId}`)
  revalidatePath(`/painel/${membership.organizationSlug}/dashboard`)
  redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}`)
}

export const updateAppointmentStatusAction = async (formData: FormData) => {
  const { session, membership } = await requireOrganizationContext()
  await assertPermission(
    session.user.id,
    membership.organizationId,
    "agenda:write",
  )

  const parsed = statusUpdateSchema.safeParse({
    appointmentId: formData.get("appointmentId"),
    status: formData.get("status"),
    reason: formData.get("reason"),
  })

  if (!parsed.success) {
    redirect(`/painel/${membership.organizationSlug}/agenda?error=invalid`)
  }

  const { appointmentId, status, reason } = parsed.data

  const [appointment] = await db
    .select()
    .from(appointments)
    .where(
      and(
        eq(appointments.id, appointmentId),
        eq(appointments.organizationId, membership.organizationId),
      ),
    )
    .limit(1)

  if (!appointment) {
    redirect(`/painel/${membership.organizationSlug}/agenda?error=not-found`)
  }

  const transitions = allowedTransitions[appointment.status] ?? []

  if (!transitions.includes(status)) {
    redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}?error=status`)
  }

  await db.transaction(async (tx) => {
    await tx
      .update(appointments)
      .set({
        status,
        cancelledAt:
          status === "CANCELLED" ? new Date() : appointment.cancelledAt,
        cancellationReason:
          status === "CANCELLED"
            ? reason || "Cancelado pelo painel"
            : appointment.cancellationReason,
        updatedAt: new Date(),
      })
      .where(eq(appointments.id, appointmentId))

    await tx.insert(appointmentStatusHistory).values({
      organizationId: membership.organizationId,
      appointmentId,
      fromStatus: appointment.status,
      toStatus: status,
      changedByUserId: session.user.id,
      reason: reason || null,
    })

    if (status === "COMPLETED") {
      const items = await tx
        .select()
        .from(appointmentItems)
        .where(eq(appointmentItems.appointmentId, appointmentId))

      if (items.length > 0) {
        await tx
          .insert(commissionEntries)
          .values(
            items.map((item) => {
              const type = item.commissionType ?? "PERCENTAGE"
              const value = Number(item.commissionValue ?? "40.00")
              const amount =
                type === "PERCENTAGE"
                  ? (Number(item.price) * value) / 100
                  : value

              return {
                organizationId: membership.organizationId,
                appointmentId,
                appointmentItemId: item.id,
                professionalId: appointment.professionalId,
                baseAmount: item.price,
                ruleId: null,
                ruleSnapshot: {
                  type,
                  value,
                  source: "appointment_item",
                },
                amount: amount.toFixed(2),
                status: "PENDING" as const,
                paidAmount: "0.00",
              }
            }),
          )
          .onConflictDoNothing()
      }

      await tx
        .update(clients)
        .set({
          visitCount: sql`${clients.visitCount} + 1`,
          totalSpent: sql`${clients.totalSpent} + ${appointment.total}`,
          lastVisitAt: appointment.startsAt,
          updatedAt: new Date(),
        })
        .where(eq(clients.id, appointment.clientId))
    }
  })

  revalidatePath(`/painel/${membership.organizationSlug}/agenda`)
  revalidatePath(`/painel/${membership.organizationSlug}/agenda/${appointmentId}`)
  revalidatePath(`/painel/${membership.organizationSlug}/clientes`)
  revalidatePath(`/painel/${membership.organizationSlug}/dashboard`)
  redirect(`/painel/${membership.organizationSlug}/agenda/${appointmentId}`)
}

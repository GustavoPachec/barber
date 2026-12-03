"use server"

import { and, eq, isNull } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { getSession } from "@/src/lib/auth/session"
import { db } from "@/src/lib/db"
import {
  appointmentItems,
  appointmentStatusHistory,
  appointments,
  professionals,
} from "@/src/lib/db/schema"
import { getClientForAuthUser } from "@/src/modules/clients/auth"
import { getOrganizationBySlug } from "@/src/modules/organizations/queries"
import { getAvailability } from "./availability"
import { availabilitySchema, publicBookingSchema } from "./schema"

const isConflictError = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: string }).code === "23P01"

export const getPublicAvailableSlotsAction = async (input: {
  organizationSlug: string
  professionalId: string
  serviceIds: string[]
  date: string
}) => {
  const parsed = availabilitySchema.safeParse(input)

  if (!parsed.success) {
    return {
      slots: [],
      error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    }
  }

  const organization = await getOrganizationBySlug(
    parsed.data.organizationSlug!,
  )

  if (!organization) {
    return { slots: [], error: "Barbearia não encontrada." }
  }

  try {
    const availability = await getAvailability({
      organizationId: organization.id,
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

export const createPublicBookingAction = async (input: {
  organizationSlug: string
  professionalId: string
  serviceIds: string[]
  date: string
  time: string
}) => {
  const parsed = publicBookingSchema.safeParse(input)

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    }
  }

  const organization = await getOrganizationBySlug(
    parsed.data.organizationSlug,
  )

  if (!organization) {
    return { error: "Barbearia não encontrada." }
  }

  const session = await getSession()

  if (!session?.user) {
    return {
      error: "Entre ou crie sua conta na barbearia para confirmar o agendamento.",
    }
  }

  const client = await getClientForAuthUser(
    organization.id,
    session.user.id,
  )

  if (!client) {
    return {
      error:
        "Conclua seu cadastro de cliente da barbearia antes de agendar.",
    }
  }

  const [professional] = await db
    .select({ id: professionals.id, name: professionals.name })
    .from(professionals)
    .where(
      and(
        eq(professionals.id, parsed.data.professionalId),
        eq(professionals.organizationId, organization.id),
        eq(professionals.isActive, true),
        isNull(professionals.deletedAt),
      ),
    )
    .limit(1)

  if (!professional) {
    return { error: "Profissional indisponível." }
  }

  try {
    const availability = await getAvailability({
      organizationId: organization.id,
      professionalId: parsed.data.professionalId,
      serviceIds: parsed.data.serviceIds,
      date: parsed.data.date,
    })

    if (!availability.slots.includes(parsed.data.time)) {
      return { error: "Horário indisponível. Escolha outro horário." }
    }

    const items = availability.items
    const totalDuration = availability.totalDuration
    const total = items
      .reduce((sum, item) => sum + Number(item.price), 0)
      .toFixed(2)
    const startsAt = new Date(`${parsed.data.date}T${parsed.data.time}:00`)
    const endsAt = new Date(startsAt.getTime() + totalDuration * 60 * 1000)

    const appointmentId = await db.transaction(async (tx) => {
      const [appointment] = await tx
        .insert(appointments)
        .values({
          organizationId: organization.id,
          clientId: client.id,
          professionalId: parsed.data.professionalId,
          status: "PENDING",
          startsAt,
          endsAt,
          subtotal: total,
          discount: "0.00",
          total,
          source: "PUBLIC",
        })
        .returning()

      await tx.insert(appointmentItems).values(
        items.map((item) => ({
          organizationId: organization.id,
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
        organizationId: organization.id,
        appointmentId: appointment.id,
        fromStatus: null,
        toStatus: "PENDING",
        reason: "Agendamento público",
      })

      return appointment.id
    })

    revalidatePath(`/b/${organization.slug}`)
    revalidatePath(`/b/${organization.slug}/agendamentos`)
    revalidatePath(`/painel/${organization.slug}/agenda`)

    return {
      success: true,
      appointmentId,
      startsAt: startsAt.toISOString(),
      endsAt: endsAt.toISOString(),
      total,
      professionalName: professional.name,
    }
  } catch (error) {
    console.error(error)

    if (isConflictError(error)) {
      return {
        error: "Esse horário acabou de ser reservado. Escolha outro horário.",
      }
    }

    return {
      error:
        error instanceof Error
          ? error.message
          : "Não foi possível criar o agendamento.",
    }
  }
}

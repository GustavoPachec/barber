"use server"

import { and, eq, isNull } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { getSession } from "@/src/lib/auth/session"
import { db } from "@/src/lib/db"
import {
  appointmentItems,
  appointmentStatusHistory,
  appointments,
  clients,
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
  clientName: string
  clientPhone: string
}) => {
  const parsed = publicBookingSchema.safeParse(input)

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    }
  }

  const organization = await getOrganizationBySlug(parsed.data.organizationSlug)

  if (!organization) {
    return { error: "Barbearia não encontrada." }
  }

  const session = await getSession()
  const authenticatedClient = session?.user
    ? await getClientForAuthUser(organization.id, session.user.id)
    : null
  const phoneE164 = parsed.data.clientPhone.replace(/\D/g, "")

  if (phoneE164.length < 10) {
    return { error: "Informe um WhatsApp válido com DDD." }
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

    const [clientByPhone] = await db
      .select()
      .from(clients)
      .where(
        and(
          eq(clients.organizationId, organization.id),
          eq(clients.phoneE164, phoneE164),
          isNull(clients.deletedAt),
        ),
      )
      .limit(1)

    if (
      session?.user &&
      !authenticatedClient &&
      clientByPhone?.authUserId &&
      clientByPhone.authUserId !== session.user.id
    ) {
      return {
        error:
          "Este WhatsApp já está vinculado a outra conta. Entre com essa conta ou use outro número.",
      }
    }

    const existingClient = authenticatedClient ?? clientByPhone ?? null
    const items = availability.items
    const totalDuration = availability.totalDuration
    const total = items
      .reduce((sum, item) => sum + Number(item.price), 0)
      .toFixed(2)
    const startsAt = new Date(`${parsed.data.date}T${parsed.data.time}:00`)
    const endsAt = new Date(startsAt.getTime() + totalDuration * 60 * 1000)

    const appointmentId = await db.transaction(async (tx) => {
      let clientId: string

      if (existingClient) {
        const updates: {
          name: string
          updatedAt: Date
          authUserId?: string
          email?: string | null
        } = {
          name:
            authenticatedClient || !existingClient.authUserId
              ? parsed.data.clientName
              : existingClient.name,
          updatedAt: new Date(),
        }

        if (session?.user && !existingClient.authUserId) {
          updates.authUserId = session.user.id
          updates.email = existingClient.email ?? session.user.email ?? null
        }

        await tx
          .update(clients)
          .set(updates)
          .where(eq(clients.id, existingClient.id))

        clientId = existingClient.id
      } else {
        const [createdClient] = await tx
          .insert(clients)
          .values({
            organizationId: organization.id,
            name: parsed.data.clientName,
            phoneE164,
            email: session?.user?.email ?? null,
            authUserId: session?.user?.id ?? null,
          })
          .returning({ id: clients.id })

        clientId = createdClient.id
      }

      const [appointment] = await tx
        .insert(appointments)
        .values({
          organizationId: organization.id,
          clientId,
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

    revalidatePath(`/barbearia/${organization.slug}`)
    revalidatePath(`/barbearia/${organization.slug}/agendamentos`)
    revalidatePath(`/painel/${organization.slug}/agenda`)
    revalidatePath(`/painel/${organization.slug}/clientes`)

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

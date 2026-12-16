"use server"

import { and, eq, isNull } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import {
  assertPermission,
  requireOrganizationContext,
} from "@/src/lib/auth/session"
import { db } from "@/src/lib/db"
import {
  professionalServices,
  professionals,
  services,
  workingHours,
} from "@/src/lib/db/schema"
import { professionalFormSchema } from "./schema"

const parseProfessionalForm = (formData: FormData) => {
  const id = formData.get("id")

  return professionalFormSchema.safeParse({
    id: typeof id === "string" && id.length > 0 ? id : undefined,
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    imageUrl: formData.get("imageUrl"),
    bio: formData.get("bio"),
    isActive: formData.get("isActive") === "on",
  })
}

export const saveProfessional = async (formData: FormData) => {
  const { session, membership } = await requireOrganizationContext()
  await assertPermission(
    session.user.id,
    membership.organizationId,
    "professionals:write",
  )

  const parsed = parseProfessionalForm(formData)

  if (!parsed.success) {
    redirect(`/painel/${membership.organizationSlug}/profissionais?error=invalid`)
  }

  const { id, name, phone, email, imageUrl, bio, isActive } = parsed.data
  const values = {
    name,
    phone: phone || null,
    email: email || null,
    imageUrl: imageUrl || null,
    bio: bio || null,
    isActive,
    updatedAt: new Date(),
  }

  if (id) {
    await db
      .update(professionals)
      .set(values)
      .where(
        and(
          eq(professionals.id, id),
          eq(professionals.organizationId, membership.organizationId),
        ),
      )
    revalidatePath(`/painel/${membership.organizationSlug}/profissionais`)
    redirect(`/painel/${membership.organizationSlug}/profissionais/${id}`)
  }

  const activeServices = await db
    .select({ id: services.id })
    .from(services)
    .where(
      and(
        eq(services.organizationId, membership.organizationId),
        eq(services.isActive, true),
        isNull(services.deletedAt),
      ),
    )

  const professionalId = await db.transaction(async (tx) => {
    const [professional] = await tx
      .insert(professionals)
      .values({
        ...values,
        organizationId: membership.organizationId,
      })
      .returning()

    await tx.insert(workingHours).values(
      [1, 2, 3, 4, 5, 6].map((weekday) => ({
        organizationId: membership.organizationId,
        professionalId: professional.id,
        weekday,
        startTime: "09:00:00",
        endTime: "19:00:00",
        breakStart: "12:00:00",
        breakEnd: "13:00:00",
        isActive: true,
      })),
    )

    if (activeServices.length > 0) {
      await tx.insert(professionalServices).values(
        activeServices.map((service) => ({
          organizationId: membership.organizationId,
          professionalId: professional.id,
          serviceId: service.id,
          commissionType: "PERCENTAGE" as const,
          commissionValue: "40.00",
        })),
      )
    }

    return professional.id
  })

  revalidatePath(`/painel/${membership.organizationSlug}/profissionais`)
  redirect(`/painel/${membership.organizationSlug}/profissionais/${professionalId}`)
}

export const updateWorkingHours = async (formData: FormData) => {
  const { session, membership } = await requireOrganizationContext()
  await assertPermission(
    session.user.id,
    membership.organizationId,
    "professionals:write",
  )

  const professionalId = formData.get("professionalId")

  if (typeof professionalId !== "string" || professionalId.length === 0) {
    redirect(`/painel/${membership.organizationSlug}/profissionais?error=invalid`)
  }

  const [professional] = await db
    .select({ id: professionals.id })
    .from(professionals)
    .where(
      and(
        eq(professionals.id, professionalId),
        eq(professionals.organizationId, membership.organizationId),
      ),
    )
    .limit(1)

  if (!professional) {
    redirect(`/painel/${membership.organizationSlug}/profissionais?error=invalid`)
  }

  const rows: (typeof workingHours.$inferInsert)[] = []
  let hasInvalidHours = false

  for (let weekday = 0; weekday < 7; weekday += 1) {
    const isActive = formData.get(`weekday-${weekday}-active`) === "on"
    const startTime = String(formData.get(`weekday-${weekday}-start`) ?? "")
    const endTime = String(formData.get(`weekday-${weekday}-end`) ?? "")
    const breakStart = String(
      formData.get(`weekday-${weekday}-breakStart`) ?? "",
    )
    const breakEnd = String(formData.get(`weekday-${weekday}-breakEnd`) ?? "")

    if (!isActive || !startTime || !endTime) {
      continue
    }

    if (startTime >= endTime) {
      hasInvalidHours = true
      break
    }

    const hasBreak = Boolean(breakStart && breakEnd)

    rows.push({
      organizationId: membership.organizationId,
      professionalId,
      weekday,
      startTime: `${startTime}:00`,
      endTime: `${endTime}:00`,
      breakStart: hasBreak ? `${breakStart}:00` : null,
      breakEnd: hasBreak ? `${breakEnd}:00` : null,
      isActive: true,
    })
  }

  if (hasInvalidHours) {
    redirect(`/painel/${membership.organizationSlug}/profissionais/${professionalId}?error=hours`)
  }

  await db.transaction(async (tx) => {
    await tx
      .delete(workingHours)
      .where(
        and(
          eq(workingHours.organizationId, membership.organizationId),
          eq(workingHours.professionalId, professionalId),
        ),
      )

    if (rows.length > 0) {
      await tx.insert(workingHours).values(rows)
    }
  })

  revalidatePath(`/painel/${membership.organizationSlug}/profissionais`)
  revalidatePath(`/painel/${membership.organizationSlug}/profissionais/${professionalId}`)
  revalidatePath(`/barbearia/${membership.organizationSlug}`)
  redirect(`/painel/${membership.organizationSlug}/profissionais/${professionalId}`)
}

export const deleteProfessional = async (formData: FormData) => {
  const { session, membership } = await requireOrganizationContext()
  await assertPermission(
    session.user.id,
    membership.organizationId,
    "professionals:write",
  )

  const id = formData.get("id")

  if (typeof id !== "string" || id.length === 0) {
    redirect(`/painel/${membership.organizationSlug}/profissionais?error=invalid`)
  }

  await db
    .update(professionals)
    .set({
      deletedAt: new Date(),
      isActive: false,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(professionals.id, id),
        eq(professionals.organizationId, membership.organizationId),
      ),
    )

  revalidatePath(`/painel/${membership.organizationSlug}/profissionais`)
  revalidatePath(`/barbearia/${membership.organizationSlug}`)
  redirect(`/painel/${membership.organizationSlug}/profissionais`)
}

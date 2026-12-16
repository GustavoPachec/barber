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
} from "@/src/lib/db/schema"
import { serviceFormSchema } from "./schema"

const parseFormData = (formData: FormData) => {
  const id = formData.get("id")

  return serviceFormSchema.safeParse({
    id: typeof id === "string" && id.length > 0 ? id : undefined,
    name: formData.get("name"),
    description: formData.get("description"),
    category: formData.get("category"),
    price: formData.get("price"),
    durationMinutes: formData.get("durationMinutes"),
    imageUrl: formData.get("imageUrl"),
    isActive: formData.get("isActive") === "on",
  })
}

export const saveService = async (formData: FormData) => {
  const { session, membership } = await requireOrganizationContext()
  await assertPermission(
    session.user.id,
    membership.organizationId,
    "services:write",
  )

  const parsed = parseFormData(formData)

  if (!parsed.success) {
    redirect(`/painel/${membership.organizationSlug}/servicos?error=invalid`)
  }

  const {
    id,
    name,
    description,
    category,
    price,
    durationMinutes,
    imageUrl,
    isActive,
  } = parsed.data

  const values = {
    name,
    description: description || null,
    category: category || null,
    price: price.toFixed(2),
    durationMinutes,
    imageUrl: imageUrl || null,
    isActive,
    updatedAt: new Date(),
  }

  if (id) {
    await db
      .update(services)
      .set(values)
      .where(
        and(
          eq(services.id, id),
          eq(services.organizationId, membership.organizationId),
        ),
      )
  } else {
    const activeProfessionals = await db
      .select({ id: professionals.id })
      .from(professionals)
      .where(
        and(
          eq(professionals.organizationId, membership.organizationId),
          eq(professionals.isActive, true),
          isNull(professionals.deletedAt),
        ),
      )

    const [service] = await db
      .insert(services)
      .values({
        ...values,
        organizationId: membership.organizationId,
      })
      .returning()

    if (activeProfessionals.length > 0) {
      await db.insert(professionalServices).values(
        activeProfessionals.map((professional) => ({
          organizationId: membership.organizationId,
          professionalId: professional.id,
          serviceId: service.id,
          commissionType: "PERCENTAGE" as const,
          commissionValue: "40.00",
        })),
      )
    }
  }

  revalidatePath(`/painel/${membership.organizationSlug}/servicos`)
  revalidatePath(`/barbearia/${membership.organizationSlug}`)
  redirect(`/painel/${membership.organizationSlug}/servicos`)
}

export const deleteService = async (formData: FormData) => {
  const { session, membership } = await requireOrganizationContext()
  await assertPermission(
    session.user.id,
    membership.organizationId,
    "services:write",
  )

  const id = formData.get("id")

  if (typeof id !== "string" || id.length === 0) {
    redirect(`/painel/${membership.organizationSlug}/servicos?error=invalid`)
  }

  await db
    .update(services)
    .set({
      deletedAt: new Date(),
      isActive: false,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(services.id, id),
        eq(services.organizationId, membership.organizationId),
      ),
    )

  revalidatePath(`/painel/${membership.organizationSlug}/servicos`)
  revalidatePath(`/barbearia/${membership.organizationSlug}`)
  redirect(`/painel/${membership.organizationSlug}/servicos`)
}

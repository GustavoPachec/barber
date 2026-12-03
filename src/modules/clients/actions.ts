"use server"

import { and, eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import {
  assertPermission,
  requireOrganizationContext,
} from "@/src/lib/auth/session"
import { db } from "@/src/lib/db"
import { clients } from "@/src/lib/db/schema"
import { clientFormSchema } from "./schema"

const parseClientForm = (formData: FormData) => {
  const id = formData.get("id")

  return clientFormSchema.safeParse({
    id: typeof id === "string" && id.length > 0 ? id : undefined,
    name: formData.get("name"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    birthDate: formData.get("birthDate"),
    notes: formData.get("notes"),
  })
}

export const saveClient = async (formData: FormData) => {
  const { session, membership } = await requireOrganizationContext()
  await assertPermission(
    session.user.id,
    membership.organizationId,
    "clients:write",
  )

  const parsed = parseClientForm(formData)

  if (!parsed.success) {
    redirect(`/painel/${membership.organizationSlug}/clientes?error=invalid`)
  }

  const { id, name, phone, email, birthDate, notes } = parsed.data
  const phoneE164 = phone.replace(/\D/g, "")

  if (phoneE164.length < 10) {
    redirect(`/painel/${membership.organizationSlug}/clientes?error=phone`)
  }

  const values = {
    name,
    phoneE164,
    email: email || null,
    birthDate: birthDate ? new Date(`${birthDate}T12:00:00`) : null,
    notes: notes || null,
    updatedAt: new Date(),
  }

  if (id) {
    await db
      .update(clients)
      .set(values)
      .where(
        and(
          eq(clients.id, id),
          eq(clients.organizationId, membership.organizationId),
        ),
      )

    revalidatePath(`/painel/${membership.organizationSlug}/clientes`)
    redirect(`/painel/${membership.organizationSlug}/clientes/${id}`)
  }

  try {
    await db.insert(clients).values({
      ...values,
      organizationId: membership.organizationId,
      createdByUserId: session.user.id,
    })
  } catch (error) {
    console.error(error)
    redirect(`/painel/${membership.organizationSlug}/clientes?error=phone`)
  }

  revalidatePath(`/painel/${membership.organizationSlug}/clientes`)
  redirect(`/painel/${membership.organizationSlug}/clientes`)
}

export const deleteClient = async (formData: FormData) => {
  const { session, membership } = await requireOrganizationContext()
  await assertPermission(
    session.user.id,
    membership.organizationId,
    "clients:write",
  )

  const id = formData.get("id")

  if (typeof id !== "string" || id.length === 0) {
    redirect(`/painel/${membership.organizationSlug}/clientes?error=invalid`)
  }

  await db
    .update(clients)
    .set({
      deletedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(clients.id, id),
        eq(clients.organizationId, membership.organizationId),
      ),
    )

  revalidatePath(`/painel/${membership.organizationSlug}/clientes`)
  redirect(`/painel/${membership.organizationSlug}/clientes`)
}

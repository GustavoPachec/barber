"use server"

import { and, eq, isNull } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { getSession } from "@/src/lib/auth/session"
import { db } from "@/src/lib/db"
import { clients } from "@/src/lib/db/schema"
import { getOrganizationBySlug } from "@/src/modules/organizations/queries"

const completeClientRegistrationSchema = z.object({
  organizationSlug: z.string().trim().min(1),
  name: z.string().trim().min(1, "Informe seu nome").max(120),
  phone: z.string().trim().min(10, "Informe seu telefone").max(30),
})

export const completeClientRegistration = async (input: {
  organizationSlug: string
  name: string
  phone: string
}) => {
  const parsed = completeClientRegistrationSchema.safeParse(input)

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    }
  }

  const session = await getSession()

  if (!session?.user) {
    return { error: "Faça login para concluir o cadastro." }
  }

  const organization = await getOrganizationBySlug(
    parsed.data.organizationSlug,
  )

  if (!organization) {
    return { error: "Barbearia não encontrada." }
  }

  const phoneE164 = parsed.data.phone.replace(/\D/g, "")

  if (phoneE164.length < 10) {
    return { error: "Telefone inválido." }
  }

  const [existingByUser] = await db
    .select({ id: clients.id })
    .from(clients)
    .where(
      and(
        eq(clients.organizationId, organization.id),
        eq(clients.authUserId, session.user.id),
        isNull(clients.deletedAt),
      ),
    )
    .limit(1)

  if (existingByUser) {
    return { success: true }
  }

  const [existingByPhone] = await db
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

  if (existingByPhone) {
    if (
      existingByPhone.authUserId &&
      existingByPhone.authUserId !== session.user.id
    ) {
      return {
        error:
          "Este telefone já está vinculado a outra conta. Use outro telefone.",
      }
    }

    await db
      .update(clients)
      .set({
        authUserId: session.user.id,
        name: parsed.data.name,
        email: existingByPhone.email ?? session.user.email ?? null,
        updatedAt: new Date(),
      })
      .where(eq(clients.id, existingByPhone.id))
  } else {
    try {
      await db.insert(clients).values({
        organizationId: organization.id,
        authUserId: session.user.id,
        name: parsed.data.name,
        phoneE164,
        email: session.user.email ?? null,
      })
    } catch (error) {
      console.error(error)
      return {
        error:
          "Não foi possível concluir o cadastro. Verifique os dados e tente novamente.",
      }
    }
  }

  revalidatePath(`/barbearia/${organization.slug}`)
  revalidatePath(`/barbearia/${organization.slug}/agendamentos`)

  return { success: true }
}

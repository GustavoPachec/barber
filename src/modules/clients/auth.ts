import { and, eq, isNull } from "drizzle-orm"
import { notFound, redirect } from "next/navigation"
import { getSession } from "@/src/lib/auth/session"
import { db } from "@/src/lib/db"
import { clients } from "@/src/lib/db/schema"
import { getOrganizationBySlug } from "@/src/modules/organizations/queries"

export const getClientForAuthUser = async (
  organizationId: string,
  authUserId: string,
) => {
  const [client] = await db
    .select()
    .from(clients)
    .where(
      and(
        eq(clients.organizationId, organizationId),
        eq(clients.authUserId, authUserId),
        isNull(clients.deletedAt),
      ),
    )
    .limit(1)

  return client ?? null
}

export const getOrganizationClientContext = async (slug: string) => {
  const organization = await getOrganizationBySlug(slug)

  if (!organization) {
    notFound()
  }

  const session = await getSession()

  if (!session?.user) {
    return { organization, session: null, client: null }
  }

  const client = await getClientForAuthUser(
    organization.id,
    session.user.id,
  )

  return { organization, session, client }
}

export const requireClientContext = async (slug: string) => {
  const organization = await getOrganizationBySlug(slug)

  if (!organization) {
    notFound()
  }

  const session = await getSession()

  if (!session?.user) {
    redirect(`/barbearia/${slug}/entrar`)
  }

  const client = await getClientForAuthUser(
    organization.id,
    session.user.id,
  )

  if (!client) {
    redirect(`/barbearia/${slug}/cadastro?complete=1`)
  }

  return { organization, session, client }
}

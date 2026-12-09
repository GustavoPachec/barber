"use server"

import { getActiveMembership, getSession } from "@/src/lib/auth/session"
import { getClientForAuthUser } from "@/src/modules/clients/auth"
import { getDefaultOrganization } from "@/src/modules/organizations/queries"

export const resolvePostLoginPath = async () => {
  const session = await getSession()

  if (!session?.user) {
    return "/entrar"
  }

  const organization = await getDefaultOrganization()

  if (!organization) {
    return "/"
  }

  const membership = await getActiveMembership(session.user.id, organization.id)

  if (membership) {
    return "/painel"
  }

  const client = await getClientForAuthUser(organization.id, session.user.id)

  if (client) {
    return "/agendamentos"
  }

  return "/cadastro?complete=1"
}

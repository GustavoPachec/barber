import { redirect } from "next/navigation"
import { ClientSignUpForm } from "@/src/components/clients/client-auth-form"
import { getSession } from "@/src/lib/auth/session"
import { getClientForAuthUser } from "@/src/modules/clients/auth"
import { getDefaultOrganization } from "@/src/modules/organizations/queries"

const ClientSignUpPage = async () => {
  const organization = await getDefaultOrganization()

  if (!organization) {
    redirect("/")
  }

  const session = await getSession()

  if (session?.user) {
    const client = await getClientForAuthUser(
      organization.id,
      session.user.id,
    )

    if (client) {
      redirect("/agendamentos")
    }
  }

  const currentSession = session as {
    user: { name?: string | null; email?: string | null }
  } | null

  return (
    <ClientSignUpForm
      organizationSlug={organization.slug}
      organizationName={organization.name}
      mode={session?.user ? "complete" : "signup"}
      defaultName={currentSession?.user.name}
      defaultEmail={currentSession?.user.email}
    />
  )
}

export default ClientSignUpPage

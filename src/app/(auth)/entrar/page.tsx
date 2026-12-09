import { redirect } from "next/navigation"
import { ClientLoginForm } from "@/src/components/clients/client-auth-form"
import {
  getActiveMembership,
  getSession,
} from "@/src/lib/auth/session"
import { getClientForAuthUser } from "@/src/modules/clients/auth"
import { getDefaultOrganization } from "@/src/modules/organizations/queries"

interface SignInPageProps {
  searchParams: Promise<{
    tipo?: string
  }>
}

const SignInPage = async (props: SignInPageProps) => {
  const searchParams = await props.searchParams
  const organization = await getDefaultOrganization()

  if (!organization) {
    redirect("/")
  }

  const session = await getSession()

  if (session?.user) {
    const membership = await getActiveMembership(
      session.user.id,
      organization.id,
    )

    if (membership) {
      redirect("/painel")
    }

    const client = await getClientForAuthUser(organization.id, session.user.id)

    if (client) {
      redirect("/agendamentos")
    }

    redirect("/cadastro?complete=1")
  }

  return (
    <ClientLoginForm
      organizationName={organization.name}
      variant={searchParams.tipo === "admin" ? "admin" : "client"}
    />
  )
}

export default SignInPage

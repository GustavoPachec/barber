import { ScissorsIcon } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { ClientSignUpForm } from "@/src/components/clients/client-auth-form"
import AmbientBackground from "@/src/components/ui/ambient-background"
import { getOrganizationClientContext } from "@/src/modules/clients/auth"

interface ClientSignUpPageProps {
  params: Promise<{
    slug: string
  }>
}

const ClientSignUpPage = async (props: ClientSignUpPageProps) => {
  const params = await props.params
  const { organization, session, client } = await getOrganizationClientContext(
    params.slug,
  )

  if (client) {
    redirect(`/barbearia/${organization.slug}/agendamentos`)
  }

  const currentSession = session as {
    user: { name?: string | null; email?: string | null }
  } | null

  return (
    <main className="relative flex min-h-full flex-col overflow-hidden bg-background">
      <AmbientBackground />
      <header className="relative z-10 border-b border-border/60 bg-background/60 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link
            href={`/barbearia/${organization.slug}`}
            className="flex items-center gap-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-[0_0_20px_hsl(var(--primary)/0.45)]">
              <ScissorsIcon className="h-4 w-4" />
            </span>
            <span className="font-bold">{organization.name}</span>
          </Link>
          <Link
            href={`/barbearia/${organization.slug}/entrar`}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Já tenho conta
          </Link>
        </div>
      </header>

      <div className="relative z-10 flex flex-1 items-center justify-center p-4">
        <ClientSignUpForm
          organizationSlug={organization.slug}
          organizationName={organization.name}
          mode={currentSession ? "complete" : "signup"}
          defaultName={currentSession?.user.name}
          defaultEmail={currentSession?.user.email}
        />
      </div>
    </main>
  )
}

export default ClientSignUpPage

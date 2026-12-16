import { ScissorsIcon } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"
import { listUserMemberships, requireSession } from "@/src/lib/auth/session"

const PanelIndexPage = async () => {
  const session = await requireSession()
  const memberships = await listUserMemberships(session.user.id)

  if (memberships.length === 0) {
    redirect("/criar-barbearia")
  }

  if (memberships.length === 1) {
    redirect(`/painel/${memberships[0].organizationSlug}/dashboard`)
  }

  return (
    <main className="mx-auto flex min-h-full w-full max-w-4xl animate-fade-in-soft flex-col justify-center px-4 py-10">
      <div className="mb-6 flex items-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ScissorsIcon className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-xl font-bold">Escolha a barbearia</h1>
          <p className="text-sm text-muted-foreground">
            Você tem acesso a mais de uma organização.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {memberships.map((membership) => (
          <Card key={membership.organizationId} className="border-border/60">
            <CardHeader>
              <CardTitle className="text-lg">
                {membership.organizationName}
              </CardTitle>
              <CardDescription>
                /barbearia/{membership.organizationSlug}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <Link
                href={`/painel/${membership.organizationSlug}/dashboard`}
                className="font-medium text-primary"
              >
                Abrir painel
              </Link>
              <p className="text-muted-foreground">{membership.roleName}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </main>
  )
}

export default PanelIndexPage

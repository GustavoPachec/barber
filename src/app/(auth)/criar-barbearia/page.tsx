import { Building2Icon } from "lucide-react"
import { redirect } from "next/navigation"
import { Button } from "@/src/app/_components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"
import { Input } from "@/src/app/_components/ui/input"
import { Label } from "@/src/app/_components/ui/label"
import { listUserMemberships, requireSession } from "@/src/lib/auth/session"
import { createOrganization } from "@/src/modules/organizations/actions"

interface OnboardingPageProps {
  searchParams: Promise<{
    error?: string
    name?: string
  }>
}

const errorMessages: Record<string, string> = {
  invalid: "Preencha nome e slug corretamente.",
  slug: "Esse slug já está em uso. Escolha outro.",
  unknown: "Não foi possível criar a barbearia. Tente novamente.",
}

const OnboardingPage = async (props: OnboardingPageProps) => {
  const searchParams = await props.searchParams
  const session = await requireSession()
  const memberships = await listUserMemberships(session.user.id)

  if (memberships.length > 0) {
    redirect("/painel")
  }

  const errorMessage = searchParams.error
    ? errorMessages[searchParams.error]
    : null

  return (
    <Card className="w-full max-w-lg border-border/60 shadow-xl">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Building2Icon className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl">Crie sua barbearia</CardTitle>
        <CardDescription>
          Configure o ambiente da sua organização para começar.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={createOrganization} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name">Nome da barbearia</Label>
            <Input
              id="name"
              name="name"
              placeholder="Barbearia Alpha"
              defaultValue={searchParams.name ?? ""}
              minLength={2}
              maxLength={120}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">Slug público</Label>
            <Input
              id="slug"
              name="slug"
              placeholder="barbearia-alpha"
              pattern="[a-z0-9-]+"
              minLength={2}
              maxLength={80}
              required
            />
            <p className="text-xs text-muted-foreground">
              Usado na página pública: /b/barbearia-alpha
            </p>
          </div>

          {errorMessage && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errorMessage}
            </p>
          )}

          <Button type="submit" className="w-full">
            Criar barbearia
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default OnboardingPage

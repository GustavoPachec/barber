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
import { ThemePicker } from "@/src/components/organizations/theme-picker"
import { listUserMemberships, requireSession } from "@/src/lib/auth/session"
import { createOrganization } from "@/src/modules/organizations/actions"

interface OnboardingPageProps {
  searchParams: Promise<{
    error?: string
    name?: string
  }>
}

const errorMessages: Record<string, string> = {
  invalid: "Revise os campos obrigatórios (nome, slug e dados válidos).",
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
    <Card className="w-full max-w-2xl border-border/60 shadow-xl">
      <CardHeader className="space-y-2 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
          <Building2Icon className="h-6 w-6 text-primary" />
        </div>
        <CardTitle className="text-2xl">Cadastre sua barbearia</CardTitle>
        <CardDescription>
          Esses dados aparecem no painel e na página pública de agendamento.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={createOrganization} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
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
                Página pública: /barbearia/{slugPlaceholder(searchParams.name)}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoUrl">URL da foto/logo</Label>
            <Input
              id="logoUrl"
              name="logoUrl"
              type="url"
              placeholder="https://exemplo.com/logo.png"
            />
            <p className="text-xs text-muted-foreground">
              Cole o link público da imagem. Pode ajustar depois.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone / WhatsApp</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                placeholder="(11) 99999-9999"
                maxLength={30}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail de contato</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="contato@barbearia.com"
                defaultValue={session.user.email ?? ""}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Endereço</Label>
            <Input
              id="address"
              name="address"
              placeholder="Rua, número - bairro, cidade"
              maxLength={200}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição (opcional)</Label>
            <textarea
              id="description"
              name="description"
              rows={3}
              maxLength={600}
              placeholder="Fale um pouco sobre a barbearia."
              className="flex w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm ring-offset-background transition-colors placeholder:text-muted-foreground hover:border-primary/30 focus-visible:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-0"
            />
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium">Tema da barbearia</p>
              <p className="text-xs text-muted-foreground">
                Escolha um dos temas. As cores são aplicadas no painel e na
                página pública.
              </p>
            </div>
            <ThemePicker />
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

const slugPlaceholder = (name?: string) =>
  (name ?? "barbearia-alpha")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "barbearia-alpha"

export default OnboardingPage

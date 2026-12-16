import { SettingsIcon } from "lucide-react"
import { notFound } from "next/navigation"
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
import {
  hasPermission,
  requireOrganizationContextBySlug,
} from "@/src/lib/auth/session"
import { findThemeKey } from "@/src/lib/theme"
import { getOrganizationBySlug } from "@/src/modules/organizations/queries"
import { updateOrganizationSettings } from "@/src/modules/organizations/actions"

interface SettingsPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ error?: string; success?: string }>
}

const errorMessages: Record<string, string> = {
  invalid: "Revise os campos e tente novamente.",
  permission: "Seu perfil não pode alterar as configurações.",
}

const SettingsPage = async (props: SettingsPageProps) => {
  const params = await props.params
  const searchParams = await props.searchParams
  const { session, membership } = await requireOrganizationContextBySlug(
    params.slug,
  )
  const organization = await getOrganizationBySlug(membership.organizationSlug)

  if (!organization) {
    notFound()
  }

  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "settings:write",
  )

  const errorMessage = searchParams.error
    ? errorMessages[searchParams.error]
    : null

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Configurações</h1>
        <p className="text-sm text-muted-foreground">
          Dados públicos e identidade visual da barbearia.
        </p>
      </div>

      {!canWrite ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Acesso restrito</CardTitle>
            <CardDescription>
              Apenas o proprietário pode alterar as configurações da barbearia.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card className="border-border/60">
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <SettingsIcon className="h-5 w-5" />
            </div>
            <CardTitle className="text-lg">Dados da barbearia</CardTitle>
            <CardDescription>
              Alterações refletem no painel e na página pública.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={updateOrganizationSettings} className="space-y-5">
              <input
                type="hidden"
                name="organizationSlug"
                value={organization.slug}
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="settings-name">Nome da barbearia</Label>
                  <Input
                    id="settings-name"
                    name="name"
                    defaultValue={organization.name}
                    minLength={2}
                    maxLength={120}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label>Slug público</Label>
                  <Input value={organization.slug} readOnly disabled />
                  <p className="text-xs text-muted-foreground">
                    /barbearia/{organization.slug}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="settings-logo">URL da foto/logo</Label>
                <Input
                  id="settings-logo"
                  name="logoUrl"
                  type="url"
                  placeholder="https://exemplo.com/logo.png"
                  defaultValue={organization.logoUrl ?? ""}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="settings-phone">Telefone / WhatsApp</Label>
                  <Input
                    id="settings-phone"
                    name="phone"
                    type="tel"
                    placeholder="(11) 99999-9999"
                    defaultValue={organization.phone ?? ""}
                    maxLength={30}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="settings-email">E-mail de contato</Label>
                  <Input
                    id="settings-email"
                    name="email"
                    type="email"
                    placeholder="contato@barbearia.com"
                    defaultValue={organization.email ?? ""}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="settings-address">Endereço</Label>
                <Input
                  id="settings-address"
                  name="address"
                  placeholder="Rua, número - bairro, cidade"
                  defaultValue={organization.address ?? ""}
                  maxLength={200}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="settings-description">Descrição</Label>
                <textarea
                  id="settings-description"
                  name="description"
                  rows={3}
                  maxLength={600}
                  defaultValue={organization.description ?? ""}
                  className="flex w-full rounded-lg border border-input bg-background/60 px-3 py-2 text-sm ring-offset-background transition-colors placeholder:text-muted-foreground hover:border-primary/30 focus-visible:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-offset-0"
                />
              </div>

              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium">Tema</p>
                  <p className="text-xs text-muted-foreground">
                    Escolha um dos temas modernos.
                  </p>
                </div>
                <ThemePicker selected={findThemeKey(organization)} />
              </div>

              {errorMessage && (
                <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {errorMessage}
                </p>
              )}

              {searchParams.success && (
                <p className="rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">
                  Configurações atualizadas.
                </p>
              )}

              <Button type="submit" className="w-full sm:w-auto">
                Salvar alterações
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

export default SettingsPage

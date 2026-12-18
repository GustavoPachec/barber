import { and, asc, eq, isNull } from "drizzle-orm"
import {
  ClockIcon,
  LogInIcon,
  MapPinIcon,
  MessageCircleIcon,
  ScissorsIcon,
  ShieldCheckIcon,
  UserRoundIcon,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/src/app/_components/ui/badge"
import { Button } from "@/src/app/_components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"
import PublicBookingFlow from "@/src/components/booking/public-booking-flow"
import { db } from "@/src/lib/db"
import {
  professionalServices,
  professionals,
  services,
} from "@/src/lib/db/schema"
import { organizationThemeStyle } from "@/src/lib/theme"
import { getOrganizationClientContext } from "@/src/modules/clients/auth"
import { getOrganizationBySlug } from "@/src/modules/organizations/queries"

export const getPublicBarbershopBySlug = getOrganizationBySlug

interface PublicBarbershopPageProps {
  slug: string
}

const PublicBarbershopPage = async ({ slug }: PublicBarbershopPageProps) => {
  const { organization, client } = await getOrganizationClientContext(slug)

  const [organizationServices, organizationProfessionals, serviceLinks] =
    await Promise.all([
      db
        .select()
        .from(services)
        .where(
          and(
            eq(services.organizationId, organization.id),
            eq(services.isActive, true),
            isNull(services.deletedAt),
          ),
        )
        .orderBy(asc(services.name)),
      db
        .select()
        .from(professionals)
        .where(
          and(
            eq(professionals.organizationId, organization.id),
            eq(professionals.isActive, true),
            isNull(professionals.deletedAt),
          ),
        )
        .orderBy(asc(professionals.name)),
      db
        .select({
          professionalId: professionalServices.professionalId,
          serviceId: professionalServices.serviceId,
        })
        .from(professionalServices)
        .where(eq(professionalServices.organizationId, organization.id)),
    ])

  const professionalServiceIds = serviceLinks.reduce<Record<string, string[]>>(
    (result, link) => {
      const current = result[link.professionalId] ?? []
      current.push(link.serviceId)
      result[link.professionalId] = current
      return result
    },
    {},
  )

  const whatsappPhone = organization.phone?.replace(/\D/g, "")
  const whatsappUrl = whatsappPhone
    ? `https://wa.me/${whatsappPhone}?text=${encodeURIComponent(
        `Olá! Quero agendar um horário na ${organization.name}.`,
      )}`
    : null

  const currencyFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  })

  return (
    <div
      className="min-h-full bg-background"
      style={organizationThemeStyle(organization)}
    >
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link
            href={`/barbearia/${organization.slug}`}
            className="flex min-w-0 items-center gap-2"
          >
            {organization.logoUrl ? (
              <Image
                src={organization.logoUrl}
                alt={organization.name}
                width={32}
                height={32}
                className="h-8 w-8 shrink-0 rounded-lg object-cover"
              />
            ) : (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <ScissorsIcon className="h-4 w-4" />
              </span>
            )}
            <span className="truncate font-bold">{organization.name}</span>
          </Link>

          <div className="flex items-center gap-2">
            {client ? (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/barbearia/${organization.slug}/agendamentos`}>
                  Meus agendamentos
                </Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
                  <Link href="/entrar">Sou admin</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href={`/barbearia/${organization.slug}/entrar`}>
                    Entrar
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl space-y-10 px-4 py-6 pb-28 sm:px-6 sm:py-10 sm:pb-10">
        <section className="relative overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-primary/20 via-card to-card p-6 sm:p-8">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/25 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-primary/15 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,hsl(var(--primary)/0.18),transparent_45%)]"
          />
          <div className="relative grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div className="space-y-4">
              <Badge variant="secondary" className="w-fit border-primary/20 bg-primary/10 text-primary">
                Agendamento online
              </Badge>
              <div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {organization.name}
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {organization.description || "Escolha seu serviço, horário e barbeiro em poucos cliques."}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                {organization.address && (
                  <span className="inline-flex items-center gap-2">
                    <MapPinIcon className="h-4 w-4 shrink-0 text-primary" />
                    {organization.address}
                  </span>
                )}
                <span className="inline-flex items-center gap-2">
                  <ShieldCheckIcon className="h-4 w-4 shrink-0 text-primary" />
                  Reserva rápida e segura
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <Button asChild className="shadow-[0_0_24px_hsl(var(--primary)/0.25)]">
                  <a href="#agendar">Agendar horário</a>
                </Button>
                {whatsappUrl && (
                  <Button variant="outline" className="gap-2" asChild>
                    <a href={whatsappUrl} target="_blank" rel="noreferrer">
                      <MessageCircleIcon className="h-4 w-4" />
                      WhatsApp
                    </a>
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: ScissorsIcon, label: "Serviços", value: String(organizationServices.length) },
                { icon: UserRoundIcon, label: "Profissionais", value: String(organizationProfessionals.length) },
                { icon: ClockIcon, label: "Agendamento", value: "Online" },
              ].map((stat) => {
                const Icon = stat.icon
                return (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-border/60 bg-background/50 p-3 text-center backdrop-blur-sm"
                  >
                    <Icon className="mx-auto mb-2 h-4 w-4 text-primary" />
                    <p className="text-lg font-bold leading-none">{stat.value}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground">{stat.label}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: ShieldCheckIcon, title: "Confirmação imediata", desc: "Horário reservado na hora." },
            { icon: ClockIcon, title: "Sem espera", desc: "Escolha o melhor horário pra você." },
            { icon: ScissorsIcon, title: "Profissionais de confiança", desc: "Atendimento com quem você prefere." },
          ].map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="flex items-start gap-3 rounded-xl border border-border/60 bg-card/40 p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{item.title}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            )
          })}
        </section>

        <section id="servicos" className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Serviços</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">O que oferecemos</h2>
            <p className="mt-1 text-sm text-muted-foreground">Escolha o serviço ideal para você.</p>
          </div>

          {organizationServices.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum serviço cadastrado no momento.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {organizationServices.map((service) => (
                <Card key={service.id} className="border-border/60 bg-card/60">
                  <CardContent className="flex items-start justify-between gap-4 p-4">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <ScissorsIcon className="h-4 w-4" />
                        </span>
                        <p className="font-semibold">{service.name}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {service.description ?? "Serviço profissional com horário marcado."}
                      </p>
                      <p className="text-xs text-muted-foreground">{service.durationMinutes} min</p>
                    </div>
                    <p className="shrink-0 text-base font-bold text-primary">
                      {currencyFormatter.format(Number(service.price))}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section id="profissionais" className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Equipe</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight">Nossos profissionais</h2>
            <p className="mt-1 text-sm text-muted-foreground">Profissionais prontos para te atender.</p>
          </div>

          {organizationProfessionals.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nenhum profissional cadastrado no momento.</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {organizationProfessionals.map((professional) => (
                <Card key={professional.id} className="border-border/60 bg-card/60 transition-colors duration-200 hover:border-primary/30">
                  <CardContent className="flex items-center gap-4 p-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                      {professional.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{professional.name}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {professional.bio ?? "Barbeiro profissional"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section id="agendar">
          <Card className="border-border/60">
            <CardHeader>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Agendamento</p>
              <CardTitle className="text-2xl">Agende seu horário</CardTitle>
              <CardDescription>
                Escolha serviço, profissional e horário. Sem cadastro obrigatório.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {organizationServices.length > 0 &&
              organizationProfessionals.length > 0 ? (
                <PublicBookingFlow
                  organizationSlug={organization.slug}
                  services={organizationServices.map((service) => ({
                    id: service.id,
                    name: service.name,
                    description: service.description,
                    price: service.price,
                    durationMinutes: service.durationMinutes,
                  }))}
                  professionals={organizationProfessionals.map(
                    (professional) => ({
                      id: professional.id,
                      name: professional.name,
                      bio: professional.bio,
                    }),
                  )}
                  professionalServiceIds={professionalServiceIds}
                  isAuthenticated={Boolean(client)}
                  clientName={client?.name}
                  clientPhone={client?.phoneE164}
                  whatsappUrl={whatsappUrl}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Agendamento online indisponível no momento.
                </p>
              )}
            </CardContent>
          </Card>
        </section>

        {!client && (
          <section id="acesso" className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Acesso</p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">Entrar na sua conta</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Cliente acompanha agendamentos. Dono acessa o painel de gestão.
              </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <Card className="border-border/60">
                <CardHeader className="space-y-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <UserRoundIcon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg">Sou cliente</CardTitle>
                  <CardDescription>
                    Entre com e-mail ou telefone para ver seus agendamentos.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button asChild className="w-full">
                    <Link href={`/barbearia/${organization.slug}/entrar`}>
                      <LogInIcon className="mr-2 h-4 w-4" />
                      Entrar como cliente
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link href={`/barbearia/${organization.slug}/cadastro`}>
                      Criar conta de cliente
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-border/60">
                <CardHeader className="space-y-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <ShieldCheckIcon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-lg">Sou administrador</CardTitle>
                  <CardDescription>
                    Dono da barbearia: gerencie agenda, serviços, profissionais e clientes.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button asChild variant="secondary" className="w-full">
                    <Link href="/entrar">
                      <ShieldCheckIcon className="mr-2 h-4 w-4" />
                      Entrar como admin
                    </Link>
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    Acesso restrito ao proprietário.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/90 p-3 backdrop-blur sm:hidden">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{organization.name}</p>
            <p className="text-xs text-muted-foreground">Agende em poucos toques</p>
          </div>
          <Button asChild className="shrink-0 shadow-[0_0_20px_hsl(var(--primary)/0.25)]">
            <a href="#agendar">Agendar</a>
          </Button>
        </div>
      </div>
    </div>
  )
}

export default PublicBarbershopPage

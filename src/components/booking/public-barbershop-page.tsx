import { and, asc, eq, isNull } from "drizzle-orm"
import {
  ClockIcon,
  MapPinIcon,
  MessageCircleIcon,
  ScissorsIcon,
  StarIcon,
} from "lucide-react"
import Link from "next/link"
import { Avatar, AvatarImage } from "@/src/app/_components/ui/avatar"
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
import { getOrganizationClientContext } from "@/src/modules/clients/auth"
import { getOrganizationBySlug } from "@/src/modules/organizations/queries"

interface PublicBarbershopPageProps {
  slug: string
}

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

export const getPublicBarbershopBySlug = getOrganizationBySlug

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

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border/60">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <Link href={`/b/${organization.slug}`} className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ScissorsIcon className="h-4 w-4" />
            </span>
            <span className="font-bold">FSW Barber</span>
          </Link>

          <div className="flex items-center gap-2">
            {client ? (
              <Button variant="outline" size="sm" asChild>
                <Link href={`/b/${organization.slug}/agendamentos`}>
                  Meus agendamentos
                </Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/b/${organization.slug}/entrar`}>Entrar</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href={`/b/${organization.slug}/cadastro`}>
                    Criar conta
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="overflow-hidden rounded-2xl border border-border/60 bg-gradient-to-br from-primary/20 via-card to-card p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-4">
              <Badge variant="secondary" className="w-fit">
                Agendamento online
              </Badge>
              <div>
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                  {organization.name}
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {organization.description}
                </p>
              </div>

              <div className="flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-4">
                <span className="flex items-center gap-2">
                  <MapPinIcon className="h-4 w-4 text-primary" />
                  {organization.address}
                </span>
                <span className="flex items-center gap-2">
                  <StarIcon className="h-4 w-4 fill-primary text-primary" />
                  5,0 de avaliação
                </span>
              </div>
            </div>

            {whatsappUrl && (
              <Button className="gap-2" asChild>
                <a href={whatsappUrl} target="_blank" rel="noreferrer">
                  <MessageCircleIcon className="h-4 w-4" />
                  Agendar pelo WhatsApp
                </a>
              </Button>
            )}
          </div>
        </section>

        <section className="mt-8" id="agendar">
          <Card className="border-border/60">
            <CardHeader>
              <CardTitle className="text-xl">Agende seu horário</CardTitle>
              <CardDescription>
                Escolha serviços, profissional, data e horário em poucos passos.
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
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  Agendamento online indisponível no momento.
                </p>
              )}
            </CardContent>
          </Card>
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">Serviços</h2>
              <p className="text-sm text-muted-foreground">
                Escolha o serviço ideal para você.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {organizationServices.map((service) => (
              <Card key={service.id} className="border-border/60">
                <CardContent className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">{service.name}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                        {service.description}
                      </p>
                    </div>
                    <Badge variant="secondary" className="shrink-0">
                      {service.category ?? "Serviço"}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between border-t border-border/60 pt-3">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <ClockIcon className="h-3.5 w-3.5" />
                      {service.durationMinutes} min
                    </span>
                    <span className="font-bold text-primary">
                      {currencyFormatter.format(Number(service.price))}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <div className="mb-4">
            <h2 className="text-xl font-bold">Profissionais</h2>
            <p className="text-sm text-muted-foreground">
              Nossa equipe está pronta para atender você.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {organizationProfessionals.map((professional) => (
              <Card key={professional.id} className="border-border/60">
                <CardContent className="flex items-center gap-3 p-4">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={professional.imageUrl ?? ""} />
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-semibold">
                      {professional.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {professional.bio ?? "Profissional da equipe"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default PublicBarbershopPage

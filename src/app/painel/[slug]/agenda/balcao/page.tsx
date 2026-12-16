import { format } from "date-fns"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Button } from "@/src/app/_components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"
import WalkInForm from "@/src/components/appointments/walk-in-form"
import {
  hasPermission,
  requireOrganizationContextBySlug,
} from "@/src/lib/auth/session"
import { listClients } from "@/src/modules/clients/queries"
import { listProfessionals } from "@/src/modules/professionals/queries"
import { listServices } from "@/src/modules/services/queries"

interface WalkInPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{
    error?: string
  }>
}

const WalkInPage = async (props: WalkInPageProps) => {
  const params = await props.params
  const searchParams = await props.searchParams
  const { session, membership } = await requireOrganizationContextBySlug(params.slug)
  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "agenda:write",
  )

  if (!canWrite) {
    redirect(`/painel/${membership.organizationSlug}/agenda`)
  }

  const [clients, professionals, services] = await Promise.all([
    listClients(membership.organizationId),
    listProfessionals(membership.organizationId),
    listServices(membership.organizationId),
  ])

  const today = format(new Date(), "yyyy-MM-dd")
  const activeProfessionals = professionals.filter(
    (professional) => professional.isActive,
  )
  const activeServices = services.filter((service) => service.isActive)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Atendimento de balcão
          </h1>
          <p className="text-sm text-muted-foreground">
            Adicione um cliente que chegou sem agendamento prévio.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link
            href={`/painel/${membership.organizationSlug}/agenda?date=${today}`}
          >
            Voltar
          </Link>
        </Button>
      </div>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">Dados do atendimento</CardTitle>
          <CardDescription>
            Disponível apenas para hoje. O cliente pode ser novo ou existente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <WalkInForm
            clients={clients.map((client) => ({
              id: client.id,
              name: client.name,
              phoneE164: client.phoneE164,
            }))}
            professionals={activeProfessionals.map((professional) => ({
              id: professional.id,
              name: professional.name,
            }))}
            services={activeServices.map((service) => ({
              id: service.id,
              name: service.name,
              price: service.price,
              durationMinutes: service.durationMinutes,
            }))}
            date={today}
            initialError={searchParams.error}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default WalkInPage

import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { CalendarPlusIcon, ClockIcon, ScissorsIcon } from "lucide-react"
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
import ClientSignOutButton from "@/src/components/clients/client-sign-out-button"
import { requireClientContext } from "@/src/modules/clients/auth"
import { getClientAppointments } from "@/src/modules/clients/queries"

interface ClientAppointmentsPageProps {
  params: Promise<{
    slug: string
  }>
}

const statusLabels: Record<string, string> = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmado",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Concluído",
  CANCELLED: "Cancelado",
  NO_SHOW: "Não compareceu",
  EXPIRED: "Expirado",
}

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

const ClientAppointmentsPage = async (props: ClientAppointmentsPageProps) => {
  const params = await props.params
  const { organization, client } = await requireClientContext(params.slug)
  const appointments = await getClientAppointments(organization.id, client.id)

  return (
    <main className="min-h-full bg-background">
      <header className="border-b border-border/60">
        <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link
            href={`/barbearia/${organization.slug}`}
            className="flex items-center gap-2"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ScissorsIcon className="h-4 w-4" />
            </span>
            <span className="font-bold">{organization.name}</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="hidden text-sm text-muted-foreground sm:block">
              {client.name}
            </span>
            <ClientSignOutButton organizationSlug={organization.slug} />
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-4xl animate-fade-in-soft space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Meus agendamentos
            </h1>
            <p className="text-sm text-muted-foreground">
              Acompanhe seus horários na {organization.name}.
            </p>
          </div>

          <Button asChild>
            <Link href={`/barbearia/${organization.slug}#agendar`}>
              <CalendarPlusIcon className="mr-2 h-4 w-4" />
              Novo agendamento
            </Link>
          </Button>
        </div>

        {appointments.length === 0 ? (
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle className="text-lg">
                Nenhum agendamento ainda
              </CardTitle>
              <CardDescription>
                Escolha um serviço e reserve seu primeiro horário.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <Link href={`/barbearia/${organization.slug}#agendar`}>
                  Agendar agora
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {appointments.map((appointment) => (
              <Card key={appointment.id} className="border-border/60">
                <CardContent className="space-y-4 p-4 sm:p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="space-y-1">
                      <p className="font-semibold">
                        {format(
                          new Date(appointment.startsAt),
                          "EEEE, dd 'de' MMMM 'às' HH:mm",
                          { locale: ptBR },
                        )}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {appointment.professionalName}
                      </p>
                    </div>
                    <Badge
                      variant={
                        ["CANCELLED","NO_SHOW","EXPIRED"].includes(appointment.status)
                          ? "secondary"
                          : "default"
                      }
                    >
                      {statusLabels[appointment.status] ?? appointment.status}
                    </Badge>
                  </div>

                  <div className="space-y-2 border-t border-border/60 pt-3 text-sm">
                    <div className="flex items-start gap-2">
                      <ScissorsIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{appointment.services.join(" + ")}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2 text-muted-foreground">
                        <ClockIcon className="h-4 w-4" />
                        Total
                      </span>
                      <span className="font-bold text-primary">
                        {currencyFormatter.format(Number(appointment.total))}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default ClientAppointmentsPage

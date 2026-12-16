import { addDays, format, isValid, subDays } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
} from "lucide-react"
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
import {
  hasPermission,
  requireOrganizationContextBySlug,
} from "@/src/lib/auth/session"
import { listAppointmentsByDate } from "@/src/modules/appointments/queries"

interface AgendaPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{
    date?: string
  }>
}

const statusLabels: Record<string, string> = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmado",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Finalizado",
  CANCELLED: "Cancelado",
  NO_SHOW: "Faltou",
  EXPIRED: "Expirado",
}

const statusVariants: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  PENDING: "outline",
  CONFIRMED: "default",
  IN_PROGRESS: "secondary",
  COMPLETED: "secondary",
  CANCELLED: "destructive",
  NO_SHOW: "destructive",
  EXPIRED: "outline",
}

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

const resolveDate = (value?: string) => {
  if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const parsed = new Date(`${value}T12:00:00`)
    if (isValid(parsed)) {
      return parsed
    }
  }

  return new Date()
}

const AgendaPage = async (props: AgendaPageProps) => {
  const params = await props.params
  const searchParams = await props.searchParams
  const { session, membership } = await requireOrganizationContextBySlug(
    params.slug,
  )
  const dateValue = searchParams.date ?? format(new Date(), "yyyy-MM-dd")
  const currentDate = resolveDate(dateValue)
  const dateKey = format(currentDate, "yyyy-MM-dd")
  const previousDate = format(subDays(currentDate, 1), "yyyy-MM-dd")
  const nextDate = format(addDays(currentDate, 1), "yyyy-MM-dd")
  const appointments = await listAppointmentsByDate(
    membership.organizationId,
    dateKey,
  )
  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "agenda:write",
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Agenda</h1>
          <p className="text-sm text-muted-foreground">
            {format(currentDate, "EEEE, d 'de' MMMM 'de' yyyy", {
              locale: ptBR,
            })}
          </p>
        </div>

        {canWrite && (
          <Button asChild>
            <Link href={`/painel/${membership.organizationSlug}/agenda/balcao`}>
              <PlusIcon className="mr-2 h-4 w-4" />
              Adicionar balcão
            </Link>
          </Button>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" asChild>
          <Link
            href={`/painel/${membership.organizationSlug}/agenda?date=${previousDate}`}
            aria-label="Dia anterior"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link
            href={`/painel/${membership.organizationSlug}/agenda?date=${format(new Date(), "yyyy-MM-dd")}`}
          >
            Hoje
          </Link>
        </Button>
        <Button variant="outline" size="icon" asChild>
          <Link
            href={`/painel/${membership.organizationSlug}/agenda?date=${nextDate}`}
            aria-label="Próximo dia"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </Link>
        </Button>
        <span className="ml-2 text-sm text-muted-foreground">
          {appointments.length} agendamento(s)
        </span>
      </div>

      {appointments.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <CalendarIcon className="h-5 w-5 text-primary" />
            </div>
            <CardTitle className="text-lg">Nenhum agendamento</CardTitle>
            <CardDescription>
              Não há compromissos para este dia.
            </CardDescription>
          </CardHeader>
          {canWrite && (
            <CardContent>
              <Button asChild>
                <Link
                  href={`/painel/${membership.organizationSlug}/agenda/balcao`}
                >
                  Adicionar atendimento de balcão
                </Link>
              </Button>
            </CardContent>
          )}
        </Card>
      ) : (
        <div className="space-y-3">
          {appointments.map((appointment) => (
            <Link
              key={appointment.id}
              href={`/painel/${membership.organizationSlug}/agenda/${appointment.id}`}
              className="block"
            >
              <Card className="border-border/60 transition-colors hover:bg-muted/40">
                <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <span className="text-sm font-bold">
                        {format(appointment.startsAt, "HH:mm")}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {format(appointment.endsAt, "HH:mm")}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold">
                        {appointment.clientName}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {appointment.services.join(" + ") || "Atendimento"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {appointment.professionalName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        statusVariants[appointment.status] ?? "secondary"
                      }
                    >
                      {statusLabels[appointment.status] ?? appointment.status}
                    </Badge>
                    <span className="text-sm font-semibold">
                      {currencyFormatter.format(Number(appointment.total))}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default AgendaPage

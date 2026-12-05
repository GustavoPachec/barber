import { format, isToday } from "date-fns"
import { ptBR } from "date-fns/locale"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { z } from "zod"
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
  requireOrganizationContext,
} from "@/src/lib/auth/session"
import {
  addServicesToAppointmentAction,
  updateAppointmentStatusAction,
} from "@/src/modules/appointments/actions"
import { getAppointment } from "@/src/modules/appointments/queries"
import { listServices } from "@/src/modules/services/queries"

interface AppointmentDetailPageProps {
  params: Promise<{
    id: string
  }>
  searchParams: Promise<{
    error?: string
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

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

const statusActions: Record<
  string,
  {
    status: string
    label: string
    variant?: "default" | "outline" | "destructive"
  }[]
> = {
  PENDING: [
    { status: "CONFIRMED", label: "Confirmar" },
    { status: "CANCELLED", label: "Cancelar", variant: "destructive" },
    { status: "NO_SHOW", label: "Registrar falta", variant: "outline" },
  ],
  CONFIRMED: [
    { status: "IN_PROGRESS", label: "Iniciar atendimento" },
    { status: "COMPLETED", label: "Finalizar" },
    { status: "CANCELLED", label: "Cancelar", variant: "destructive" },
    { status: "NO_SHOW", label: "Registrar falta", variant: "outline" },
  ],
  IN_PROGRESS: [
    { status: "COMPLETED", label: "Finalizar" },
    { status: "CANCELLED", label: "Cancelar", variant: "destructive" },
  ],
}

const AppointmentDetailPage = async (props: AppointmentDetailPageProps) => {
  const searchParams = await props.searchParams
  const params = await props.params
  const { session, membership } = await requireOrganizationContext()
  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "agenda:write",
  )

  if (!canWrite) {
    redirect(`/painel/${membership.organizationSlug}/agenda`)
  }

  if (!z.string().uuid().safeParse(params.id).success) {
    notFound()
  }

  const appointment = await getAppointment(membership.organizationId, params.id)

  if (!appointment) {
    notFound()
  }

  const dateKey = format(appointment.appointment.startsAt, "yyyy-MM-dd")
  const actions = statusActions[appointment.appointment.status] ?? []
  const canAddServices =
    isToday(appointment.appointment.startsAt) &&
    ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(
      appointment.appointment.status,
    )
  const existingServiceIds = new Set(
    appointment.items.map((item) => item.serviceId),
  )
  const availableServices = canAddServices
    ? (await listServices(membership.organizationId)).filter(
        (service) => service.isActive && !existingServiceIds.has(service.id),
      )
    : []

  const errorMessages: Record<string, string> = {
    status: "Transição de status inválida.",
    today: "Só é possível adicionar serviços em atendimentos de hoje.",
    duplicate: "Os serviços selecionados já estão no agendamento.",
    slot: "Não há tempo disponível para adicionar esses serviços.",
    conflict: "O novo horário conflita com outro agendamento.",
    invalid: "Não foi possível adicionar os serviços.",
    unknown: "Não foi possível adicionar os serviços.",
  }
  const errorMessage = searchParams.error
    ? errorMessages[searchParams.error]
    : null

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Agendamento</h1>
          <p className="text-sm text-muted-foreground">
            {format(
              appointment.appointment.startsAt,
              "EEEE, d 'de' MMMM 'às' HH:mm",
              { locale: ptBR },
            )}
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link
            href={`/painel/${membership.organizationSlug}/agenda?date=${dateKey}`}
          >
            Voltar
          </Link>
        </Button>
      </div>

      {errorMessage && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      )}

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-start justify-between gap-4">
          <div>
            <CardTitle className="text-lg">{appointment.client.name}</CardTitle>
            <CardDescription>{appointment.client.phoneE164}</CardDescription>
          </div>
          <Badge variant="secondary">
            {statusLabels[appointment.appointment.status] ??
              appointment.appointment.status}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs text-muted-foreground">Profissional</p>
              <p className="text-sm font-medium">
                {appointment.professional.name}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Horário</p>
              <p className="text-sm font-medium">
                {format(appointment.appointment.startsAt, "HH:mm")} -{" "}
                {format(appointment.appointment.endsAt, "HH:mm")}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-sm font-medium">
                {currencyFormatter.format(
                  Number(appointment.appointment.total),
                )}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Origem</p>
              <p className="text-sm font-medium">
                {appointment.appointment.source}
              </p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs text-muted-foreground">Serviços</p>
            <div className="space-y-2">
              {appointment.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border border-border/60 p-2 text-sm"
                >
                  <span>{item.serviceName}</span>
                  <span className="text-muted-foreground">
                    {item.durationMinutes} min ·{" "}
                    {currencyFormatter.format(Number(item.price))}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {appointment.appointment.notes && (
            <div>
              <p className="text-xs text-muted-foreground">Observações</p>
              <p className="text-sm">{appointment.appointment.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {actions.length > 0 && (
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-lg">Ações</CardTitle>
            <CardDescription>Atualize o status do atendimento.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {actions.map((action) => (
              <form key={action.status} action={updateAppointmentStatusAction}>
                <input
                  type="hidden"
                  name="appointmentId"
                  value={appointment.appointment.id}
                />
                <input type="hidden" name="status" value={action.status} />
                <input
                  type="hidden"
                  name="reason"
                  value={`Alterado para ${action.status.toLowerCase()}`}
                />
                <Button type="submit" variant={action.variant ?? "default"}>
                  {action.label}
                </Button>
              </form>
            ))}
          </CardContent>
        </Card>
      )}

      {canAddServices && availableServices.length > 0 && (
        <Card className="border-border/60">
          <CardHeader>
            <CardTitle className="text-lg">Adicionar serviços</CardTitle>
            <CardDescription>
              Acrescente serviços ao atendimento de hoje. Duração e total serão
              recalculados.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={addServicesToAppointmentAction} className="space-y-3">
              <input
                type="hidden"
                name="appointmentId"
                value={appointment.appointment.id}
              />
              <div className="grid gap-2 sm:grid-cols-2">
                {availableServices.map((service) => (
                  <label
                    key={service.id}
                    className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-border/60 p-3 text-sm hover:bg-muted"
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        name="serviceIds"
                        value={service.id}
                        className="h-4 w-4 rounded border-input"
                      />
                      <span>
                        <span className="block font-medium">
                          {service.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {service.durationMinutes} min
                        </span>
                      </span>
                    </span>
                    <span className="text-xs font-semibold text-primary">
                      {currencyFormatter.format(Number(service.price))}
                    </span>
                  </label>
                ))}
              </div>
              <Button type="submit">Adicionar serviços</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">Histórico</CardTitle>
          <CardDescription>Alterações de status registradas.</CardDescription>
        </CardHeader>
        <CardContent>
          {appointment.history.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum histórico registrado.
            </p>
          ) : (
            <div className="space-y-2">
              {appointment.history.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border/60 p-2 text-sm"
                >
                  <span>
                    {entry.fromStatus ?? "Início"} → {entry.toStatus}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {format(entry.createdAt, "dd/MM/yyyy HH:mm")}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default AppointmentDetailPage

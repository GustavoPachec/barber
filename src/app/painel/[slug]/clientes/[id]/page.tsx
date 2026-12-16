import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Badge } from "@/src/app/_components/ui/badge"
import { Button } from "@/src/app/_components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"
import ClientForm from "@/src/components/clients/client-form"
import {
  hasPermission,
  requireOrganizationContextBySlug,
} from "@/src/lib/auth/session"
import { deleteClient } from "@/src/modules/clients/actions"
import ConfirmActionDialog from "@/src/components/ui/confirm-action-dialog"
import { getClient, getClientAppointments } from "@/src/modules/clients/queries"

interface ClientDetailPageProps {
  params: Promise<{
    slug: string
    id: string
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

const ClientDetailPage = async (props: ClientDetailPageProps) => {
  const params = await props.params
  const { session, membership } = await requireOrganizationContextBySlug(params.slug)
  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "clients:write",
  )

  if (!canWrite) {
    redirect(`/painel/${membership.organizationSlug}/clientes`)
  }

  const client = await getClient(membership.organizationId, params.id)

  if (!client) {
    notFound()
  }

  const history = await getClientAppointments(
    membership.organizationId,
    client.id,
  )

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{client.name}</h1>
          <p className="text-sm text-muted-foreground">{client.phoneE164}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/painel/${membership.organizationSlug}/clientes`}>
            Voltar
          </Link>
        </Button>
      </div>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">Dados do cliente</CardTitle>
          <CardDescription>
            Atualize as informações e observações.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ClientForm client={client} />
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">Histórico de atendimentos</CardTitle>
          <CardDescription>
            {history.length} agendamento(s) registrados.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {history.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Nenhum atendimento registrado.
            </p>
          ) : (
            <div className="space-y-3">
              {history.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex flex-col justify-between gap-2 rounded-lg border border-border/60 p-3 sm:flex-row sm:items-center"
                >
                  <div>
                    <p className="text-sm font-semibold">
                      {appointment.services.join(" + ") || "Atendimento"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {appointment.professionalName} ·{" "}
                      {format(appointment.startsAt, "dd/MM/yyyy 'às' HH:mm", {
                        locale: ptBR,
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">
                      {statusLabels[appointment.status] ?? appointment.status}
                    </Badge>
                    <span className="text-sm font-semibold">
                      {currencyFormatter.format(Number(appointment.total))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-lg text-destructive">
            Excluir cliente
          </CardTitle>
          <CardDescription>
            O cliente será removido da listagem, mas o histórico é preservado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ConfirmActionDialog
            trigger={
              <Button type="button" variant="destructive">
                Excluir cliente
              </Button>
            }
            title="Excluir cliente"
            description={`Tem certeza que deseja excluir "${client.name}"? O cliente sai da listagem, mas o histórico é preservado.`}
            confirmLabel="Excluir cliente"
            formAction={deleteClient}
            fields={{ id: client.id }}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default ClientDetailPage

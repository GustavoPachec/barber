import { ClockIcon, PlusIcon, ScissorsIcon } from "lucide-react"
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
import { listServices } from "@/src/modules/services/queries"
import { deleteService } from "@/src/modules/services/actions"
import { SearchParamsToast } from "@/src/app/_components/ui/search-params-toast"
import ConfirmActionDialog from "@/src/components/ui/confirm-action-dialog"

interface ServicesPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{
    error?: string
  }>
}

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

const ServicesPage = async (props: ServicesPageProps) => {
  const params = await props.params
  const searchParams = await props.searchParams
  const { session, membership } = await requireOrganizationContextBySlug(params.slug)
  const services = await listServices(membership.organizationId)
  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "services:write",
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Serviços</h1>
          <p className="text-sm text-muted-foreground">
            Preços, duração e disponibilidade dos serviços.
          </p>
        </div>

        {canWrite && (
          <Button asChild>
            <Link href={`/painel/${membership.organizationSlug}/servicos/new`}>
              <PlusIcon className="mr-2 h-4 w-4" />
              Novo serviço
            </Link>
          </Button>
        )}
      </div>

      <SearchParamsToast
        errorMessages={{ invalid: "Não foi possível salvar o serviço. Verifique os dados." }}
      />

      {services.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-lg">Nenhum serviço cadastrado</CardTitle>
            <CardDescription>
              Cadastre o primeiro serviço para começar a receber agendamentos.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {services.map((service) => (
            <Card key={service.id} className="border-border/60">
              <CardContent className="space-y-4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <ScissorsIcon className="h-4 w-4" />
                      </span>
                      <h2 className="truncate font-semibold">{service.name}</h2>
                    </div>
                    <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">
                      {service.description ?? "Sem descrição"}
                    </p>
                  </div>
                  <Badge
                    variant={service.isActive ? "default" : "secondary"}
                    className="shrink-0"
                  >
                    {service.isActive ? "Ativo" : "Inativo"}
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

                <div className="flex items-center gap-2">
                  {canWrite && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      asChild
                    >
                      <Link
                        href={`/painel/${membership.organizationSlug}/servicos/${service.id}`}
                      >
                        Editar
                      </Link>
                    </Button>
                  )}

                  {canWrite && (
                    <ConfirmActionDialog
                      trigger={
                        <Button type="button" variant="destructive" size="sm" className="flex-1">
                          Excluir
                        </Button>
                      }
                      title="Excluir serviço"
                      description={`Tem certeza que deseja excluir "${service.name}"? O serviço será desativado.`}
                      confirmLabel="Excluir serviço"
                      formAction={deleteService}
                      fields={{ id: service.id }}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default ServicesPage

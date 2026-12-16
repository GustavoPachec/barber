import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Button } from "@/src/app/_components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"
import ServiceForm from "@/src/components/services/service-form"
import {
  hasPermission,
  requireOrganizationContextBySlug,
} from "@/src/lib/auth/session"
import { deleteService } from "@/src/modules/services/actions"
import ConfirmActionDialog from "@/src/components/ui/confirm-action-dialog"
import { getService } from "@/src/modules/services/queries"

interface EditServicePageProps {
  params: Promise<{
    slug: string
    id: string
  }>
}

const EditServicePage = async (props: EditServicePageProps) => {
  const params = await props.params
  const { session, membership } = await requireOrganizationContextBySlug(params.slug)
  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "services:write",
  )

  if (!canWrite) {
    redirect(`/painel/${membership.organizationSlug}/servicos`)
  }

  const service = await getService(membership.organizationId, params.id)

  if (!service) {
    notFound()
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Editar serviço</h1>
          <p className="text-sm text-muted-foreground">{service.name}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/painel/${membership.organizationSlug}/servicos`}>
            Voltar
          </Link>
        </Button>
      </div>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">Dados do serviço</CardTitle>
          <CardDescription>Atualize as informações do serviço.</CardDescription>
        </CardHeader>
        <CardContent>
          <ServiceForm service={service} />
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-lg text-destructive">
            Excluir serviço
          </CardTitle>
          <CardDescription>
            O serviço será desativado e removido da listagem.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ConfirmActionDialog
            trigger={
              <Button type="button" variant="destructive">
                Excluir serviço
              </Button>
            }
            title="Excluir serviço"
            description={`Tem certeza que deseja excluir "${service.name}"? Essa ação remove o serviço da listagem.`}
            confirmLabel="Excluir serviço"
            formAction={deleteService}
            fields={{ id: service.id }}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default EditServicePage

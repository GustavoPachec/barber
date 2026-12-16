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
import ProfessionalForm from "@/src/components/professionals/professional-form"
import WorkingHoursForm from "@/src/components/professionals/working-hours-form"
import {
  hasPermission,
  requireOrganizationContextBySlug,
} from "@/src/lib/auth/session"
import { deleteProfessional } from "@/src/modules/professionals/actions"
import ConfirmActionDialog from "@/src/components/ui/confirm-action-dialog"
import {
  getProfessional,
  getWorkingHours,
} from "@/src/modules/professionals/queries"
import { SearchParamsToast } from "@/src/app/_components/ui/search-params-toast"

interface EditProfessionalPageProps {
  params: Promise<{
    slug: string
    id: string
  }>
  searchParams: Promise<{
    error?: string
  }>
}

const EditProfessionalPage = async (props: EditProfessionalPageProps) => {
  const searchParams = await props.searchParams
  const params = await props.params
  const { session, membership } = await requireOrganizationContextBySlug(params.slug)
  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "professionals:write",
  )

  if (!canWrite) {
    redirect(`/painel/${membership.organizationSlug}/profissionais`)
  }

  const professional = await getProfessional(
    membership.organizationId,
    params.id,
  )

  if (!professional) {
    notFound()
  }

  const hours = await getWorkingHours(
    membership.organizationId,
    professional.id,
  )

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Editar profissional
          </h1>
          <p className="text-sm text-muted-foreground">{professional.name}</p>
        </div>
        <Button variant="outline" asChild>
          <Link href={`/painel/${membership.organizationSlug}/profissionais`}>
            Voltar
          </Link>
        </Button>
      </div>

      <SearchParamsToast
        errorMessages={{ hours: "Horário inválido. O início deve ser antes do fim." }}
      />

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">Dados do profissional</CardTitle>
          <CardDescription>
            Atualize as informações do membro da equipe.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfessionalForm professional={professional} />
        </CardContent>
      </Card>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">Horário de trabalho</CardTitle>
          <CardDescription>
            Marque os dias ativos e configure os intervalos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <WorkingHoursForm professionalId={professional.id} hours={hours} />
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-lg text-destructive">
            Desativar profissional
          </CardTitle>
          <CardDescription>
            O profissional será removido da listagem e da agenda pública.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ConfirmActionDialog
            trigger={
              <Button type="button" variant="destructive">
                Desativar profissional
              </Button>
            }
            title="Desativar profissional"
            description={`Tem certeza que deseja desativar "${professional.name}"? Ele será removido da listagem e da agenda pública.`}
            confirmLabel="Desativar profissional"
            formAction={deleteProfessional}
            fields={{ id: professional.id }}
          />
        </CardContent>
      </Card>
    </div>
  )
}

export default EditProfessionalPage

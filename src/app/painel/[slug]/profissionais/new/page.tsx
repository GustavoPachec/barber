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
import ProfessionalForm from "@/src/components/professionals/professional-form"
import {
  hasPermission,
  requireOrganizationContextBySlug,
} from "@/src/lib/auth/session"

interface NewProfessionalPageProps {
  params: Promise<{ slug: string }>
}

const NewProfessionalPage = async (props: NewProfessionalPageProps) => {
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

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Novo profissional
          </h1>
          <p className="text-sm text-muted-foreground">
            Cadastre um membro da equipe.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link
            href={`/painel/${membership.organizationSlug}/profissionais`}
          >
            Voltar
          </Link>
        </Button>
      </div>

      <Card className="border-border/60">
        <CardHeader>
          <CardTitle className="text-lg">Dados do profissional</CardTitle>
          <CardDescription>
            Horários padrão e serviços serão vinculados automaticamente.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfessionalForm />
        </CardContent>
      </Card>
    </div>
  )
}

export default NewProfessionalPage

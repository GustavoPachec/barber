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
import ServiceForm from "@/src/components/services/service-form"
import {
  hasPermission,
  requireOrganizationContextBySlug,
} from "@/src/lib/auth/session"

interface NewServicePageProps {
  params: Promise<{ slug: string }>
}

const NewServicePage = async (props: NewServicePageProps) => {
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

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Novo serviço</h1>
          <p className="text-sm text-muted-foreground">
            Cadastre um serviço da barbearia.
          </p>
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
          <CardDescription>
            Informe preço e duração para o cálculo da agenda.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ServiceForm />
        </CardContent>
      </Card>
    </div>
  )
}

export default NewServicePage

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
import ClientForm from "@/src/components/clients/client-form"
import {
  hasPermission,
  requireOrganizationContext,
} from "@/src/lib/auth/session"

const NewClientPage = async () => {
  const { session, membership } = await requireOrganizationContext()
  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "clients:write",
  )

  if (!canWrite) {
    redirect(`/painel/${membership.organizationSlug}/clientes`)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Novo cliente</h1>
          <p className="text-sm text-muted-foreground">
            Cadastre o cliente para vincular agendamentos.
          </p>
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
            Telefone é usado para identificar o cliente no WhatsApp.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ClientForm />
        </CardContent>
      </Card>
    </div>
  )
}

export default NewClientPage

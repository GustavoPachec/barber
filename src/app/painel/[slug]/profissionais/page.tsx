import { MailIcon, MapPinIcon, PhoneIcon, PlusIcon } from "lucide-react"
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
import { listProfessionals } from "@/src/modules/professionals/queries"

interface ProfessionalsPageProps { params: Promise<{ slug: string }> }

const ProfessionalsPage = async (props: ProfessionalsPageProps) => {
  const params = await props.params
  const { session, membership } = await requireOrganizationContextBySlug(params.slug)
  const professionals = await listProfessionals(membership.organizationId)
  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "professionals:write",
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Profissionais</h1>
          <p className="text-sm text-muted-foreground">
            Equipe, contatos, horários e disponibilidade.
          </p>
        </div>

        {canWrite && (
          <Button asChild>
            <Link
              href={`/painel/${membership.organizationSlug}/profissionais/new`}
            >
              <PlusIcon className="mr-2 h-4 w-4" />
              Novo profissional
            </Link>
          </Button>
        )}
      </div>

      {professionals.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-lg">
              Nenhum profissional cadastrado
            </CardTitle>
            <CardDescription>
              Cadastre a equipe para começar a montar a agenda.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {professionals.map((professional) => (
            <Card key={professional.id} className="border-border/60">
              <CardContent className="space-y-4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-lg font-bold text-primary">
                      {professional.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold">
                        {professional.name}
                      </h2>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {professional.bio ?? "Profissional da equipe"}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={professional.isActive ? "default" : "secondary"}
                    className="shrink-0"
                  >
                    {professional.isActive ? "Ativo" : "Inativo"}
                  </Badge>
                </div>

                <div className="space-y-1 text-xs text-muted-foreground">
                  {professional.phone && (
                    <p className="flex items-center gap-2">
                      <PhoneIcon className="h-3.5 w-3.5" />
                      {professional.phone}
                    </p>
                  )}
                  {professional.email && (
                    <p className="flex items-center gap-2">
                      <MailIcon className="h-3.5 w-3.5" />
                      {professional.email}
                    </p>
                  )}
                  <p className="flex items-center gap-2">
                    <MapPinIcon className="h-3.5 w-3.5" />
                    Agenda da organização
                  </p>
                </div>

                {canWrite && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    asChild
                  >
                    <Link
                href={`/painel/${membership.organizationSlug}/profissionais/${professional.id}`}
              >
                      Editar profissional
                    </Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default ProfessionalsPage

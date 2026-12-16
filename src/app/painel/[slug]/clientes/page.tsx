import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { PhoneIcon, PlusIcon, SearchIcon, UsersIcon } from "lucide-react"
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
import { listClients } from "@/src/modules/clients/queries"
import { SearchParamsToast } from "@/src/app/_components/ui/search-params-toast"

interface ClientsPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{
    search?: string
    error?: string
  }>
}

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

const ClientsPage = async (props: ClientsPageProps) => {
  const params = await props.params
  const searchParams = await props.searchParams
  const { session, membership } = await requireOrganizationContextBySlug(params.slug)
  const clients = await listClients(
    membership.organizationId,
    searchParams.search,
  )
  const canWrite = await hasPermission(
    session.user.id,
    membership.organizationId,
    "clients:write",
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Clientes</h1>
          <p className="text-sm text-muted-foreground">
            Busque clientes e acompanhe o histórico de atendimentos.
          </p>
        </div>

        {canWrite && (
          <Button asChild>
            <Link href={`/painel/${membership.organizationSlug}/clientes/new`}>
              <PlusIcon className="mr-2 h-4 w-4" />
              Novo cliente
            </Link>
          </Button>
        )}
      </div>

      <SearchParamsToast
        errorMessages={{
          phone: "Telefone já cadastrado ou inválido.",
          invalid: "Não foi possível salvar o cliente.",
        }}
      />

      <form className="flex gap-2">
        <div className="relative flex-1">
          <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            name="search"
            defaultValue={searchParams.search ?? ""}
            placeholder="Buscar por nome, telefone ou e-mail"
            className="flex h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>
        <Button type="submit">Buscar</Button>
      </form>

      {clients.length === 0 ? (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle className="text-lg">Nenhum cliente encontrado</CardTitle>
            <CardDescription>
              Ajuste a busca ou cadastre um novo cliente.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {clients.map((client) => (
            <Card key={client.id} className="border-border/60">
              <CardContent className="space-y-4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <UsersIcon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate font-semibold">{client.name}</h2>
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <PhoneIcon className="h-3 w-3" />
                        {client.phoneE164}
                      </p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="shrink-0">
                    {client.visitCount} visitas
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <p className="text-muted-foreground">Total gasto</p>
                    <p className="font-semibold">
                      {currencyFormatter.format(Number(client.totalSpent))}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Última visita</p>
                    <p className="font-semibold">
                      {client.lastVisitAt
                        ? format(client.lastVisitAt, "dd/MM/yyyy", {
                            locale: ptBR,
                          })
                        : "Nenhuma"}
                    </p>
                  </div>
                </div>

                <Button variant="outline" size="sm" className="w-full" asChild>
                  <Link
                    href={`/painel/${membership.organizationSlug}/clientes/${client.id}`}
                  >
                    Ver cliente
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default ClientsPage

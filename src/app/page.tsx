import type { Metadata } from "next"
import PublicBarbershopPage from "@/src/components/booking/public-barbershop-page"
import { ScissorsIcon } from "lucide-react"
import { Button } from "@/src/app/_components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"
import { getDefaultOrganization } from "@/src/modules/organizations/queries"

export const dynamic = "force-dynamic"

export const generateMetadata = async (): Promise<Metadata> => {
  const organization = await getDefaultOrganization()

  if (!organization) {
    return { title: "FSW Barber" }
  }

  return {
    title: `${organization.name} | Agendamento online`,
    description: organization.description ?? undefined,
  }
}

const Home = async () => {
  const organization = await getDefaultOrganization()

  if (!organization) {
    return (
      <main className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ScissorsIcon className="h-6 w-6" />
            </div>
            <CardTitle>Barbearia não configurada</CardTitle>
            <CardDescription>
              Configure os dados da barbearia no banco (ou rode o seed) para
              liberar a página de agendamento.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <a href="/painel">Acessar painel</a>
            </Button>
          </CardContent>
        </Card>
      </main>
    )
  }

  return <PublicBarbershopPage />
}

export default Home

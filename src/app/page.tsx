import { ScissorsIcon } from "lucide-react"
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
import { getDefaultOrganizationSlug } from "@/src/modules/organizations/queries"

export const dynamic = "force-dynamic"

const Home = async () => {
  const slug = await getDefaultOrganizationSlug()

  if (!slug) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ScissorsIcon className="h-6 w-6" />
            </div>
            <CardTitle>Nenhuma barbearia configurada</CardTitle>
            <CardDescription>
              Cadastre a primeira barbearia no painel para liberar o agendamento
              online.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/entrar">Acessar painel</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  redirect(`/b/${slug}`)
}

export default Home

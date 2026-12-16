import {
  ArrowRightIcon,
  CalendarCheckIcon,
  PaletteIcon,
  ScissorsIcon,
  ShieldCheckIcon,
  StoreIcon,
  UserRoundIcon,
} from "lucide-react"
import Link from "next/link"
import { Badge } from "@/src/app/_components/ui/badge"
import { Button } from "@/src/app/_components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"

const Home = () => {
  return (
    <main className="relative mx-auto flex min-h-full w-full max-w-6xl flex-col justify-center px-4 py-12 sm:px-6 lg:py-20">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-primary/20 blur-[100px]"
      />

      <div className="flex animate-fade-in flex-col items-center text-center">
        <Badge variant="secondary" className="mb-5 gap-1.5 px-3 py-1">
          <ScissorsIcon className="h-3.5 w-3.5" />
          Plataforma para barbearias
        </Badge>

        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
          <ScissorsIcon className="h-8 w-8" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
          Gerencie sua barbearia
        </h1>
        <p className="mt-3 max-w-xl text-balance text-sm text-muted-foreground sm:text-base">
          Crie sua conta, cadastre a barbearia e receba uma página própria de
          agendamento com a identidade visual do seu negócio.
        </p>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/cadastro">
              Criar minha barbearia
              <ArrowRightIcon className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/entrar">Já tenho conta</Link>
          </Button>
        </div>
      </div>

      <div className="mt-10 grid animate-fade-in gap-4 sm:mt-12 md:grid-cols-2">
        <Card className="group relative overflow-hidden border-border/60 transition-colors hover:border-primary/50">
          <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
          <CardHeader className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <StoreIcon className="h-5 w-5" />
            </div>
            <CardTitle className="mt-3 text-xl">Sou dono de barbearia</CardTitle>
            <CardDescription>
              Cadastre a barbearia, escolha as cores e gerencie a operação.
            </CardDescription>
          </CardHeader>
          <CardContent className="relative">
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <CalendarCheckIcon className="h-4 w-4 text-primary" />
                Agenda, clientes e profissionais
              </li>
              <li className="flex items-center gap-2">
                <PaletteIcon className="h-4 w-4 text-primary" />
                Página pública com suas cores
              </li>
            </ul>
          </CardContent>
          <CardFooter className="relative">
            <Button asChild className="w-full sm:w-auto">
              <Link href="/cadastro">Começar agora</Link>
            </Button>
          </CardFooter>
        </Card>

        <Card className="group relative overflow-hidden border-border/60 transition-colors hover:border-primary/50">
          <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
          <CardHeader className="relative">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserRoundIcon className="h-5 w-5" />
            </div>
            <CardTitle className="mt-3 text-xl">Sou cliente</CardTitle>
            <CardDescription>
              O agendamento é feito pelo link da barbearia que você frequenta.
            </CardDescription>
          </CardHeader>
          <CardContent className="relative">
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <ShieldCheckIcon className="h-4 w-4 text-primary" />
                Escolha serviço, profissional e horário
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheckIcon className="h-4 w-4 text-primary" />
                Acompanhe seus agendamentos
              </li>
            </ul>
          </CardContent>
          <CardFooter className="relative">
            <p className="text-sm text-muted-foreground">
              Acesse o link da sua barbearia para agendar.
            </p>
          </CardFooter>
        </Card>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            icon: StoreIcon,
            title: "Cadastro completo",
            text: "Nome, slug, foto, contato e endereço.",
          },
          {
            icon: PaletteIcon,
            title: "Cores próprias",
            text: "Paleta aplicada no painel e na página pública.",
          },
          {
            icon: CalendarCheckIcon,
            title: "Agendamento online",
            text: "Link exclusivo para seus clientes.",
          },
        ].map((feature) => {
          const Icon = feature.icon

          return (
            <div
              key={feature.title}
              className="flex items-start gap-3 rounded-xl border border-border/60 bg-card/40 p-4"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold">{feature.title}</p>
                <p className="text-xs text-muted-foreground">{feature.text}</p>
              </div>
            </div>
          )
        })}
      </div>
    </main>
  )
}

export default Home

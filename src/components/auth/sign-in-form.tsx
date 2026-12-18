"use client"

import { Loader2, LockIcon, LogInIcon, MailIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/src/app/_components/ui/button"
import { Input } from "@/src/app/_components/ui/input"
import { Label } from "@/src/app/_components/ui/label"
import AuthCard from "@/src/components/auth/auth-card"
import FanOpenLink from "@/src/components/auth/fan-open-link"
import GoogleIcon from "@/src/components/auth/google-icon"
import { signIn } from "@/src/lib/auth/client"

const SignInForm = () => {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleEmailSignIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsLoading(true)

    const result = await signIn.email({
      email: email.trim(),
      password,
    })

    setIsLoading(false)

    if (result.error) {
      setError(result.error.message ?? "Não foi possível entrar.")
      return
    }

    router.push("/painel")
    router.refresh()
  }

  const handleGoogleSignIn = async () => {
    setError(null)
    await signIn.social({
      provider: "google",
      callbackURL: "/painel",
    })
  }

  return (
    <AuthCard
      icon={<LogInIcon className="h-5 w-5" />}
      eyebrow="FSW / Acesso proprietário"
      title="Entrar no painel"
      description="Acesse sua barbearia e gerencie a operação."
      index="01"
      className="max-w-xl"
    >
      <form onSubmit={handleEmailSignIn} className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:max-w-[260px]">
            <Label htmlFor="email">E-mail</Label>
            <div className="relative">
              <MailIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="voce@barbearia.com"
                className="pl-9"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5 sm:max-w-[260px]">
            <Label htmlFor="password">Senha</Label>
            <div className="relative">
              <LockIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Sua senha"
                className="pl-9"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
          </div>
        </div>

        {error && (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="submit"
            className="w-full px-6 sm:w-auto"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Entrando...
              </>
            ) : (
              "Entrar"
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="google-btn w-full gap-2 sm:w-auto"
            onClick={handleGoogleSignIn}
          >
            <GoogleIcon className="google-icon" />
            Continuar com Google
          </Button>
        </div>
      </form>

      <p className="text-center text-xs text-muted-foreground sm:text-right">
        Ainda não tem conta?{" "}
        <FanOpenLink href="/cadastro" className="font-medium text-primary">
          Criar conta de proprietário
        </FanOpenLink>
      </p>
    </AuthCard>
  )
}

export default SignInForm

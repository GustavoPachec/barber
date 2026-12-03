"use client"

import { Loader2, LockIcon, LogInIcon, MailIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/src/app/_components/ui/button"
import { Card, CardContent } from "@/src/app/_components/ui/card"
import { Input } from "@/src/app/_components/ui/input"
import { Label } from "@/src/app/_components/ui/label"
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
    <Card className="w-full max-w-md border-border/60 shadow-xl">
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <LogInIcon className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Entrar no painel</h1>
          <p className="text-sm text-muted-foreground">
            Acesse sua barbearia e gerencie a operação.
          </p>
        </div>

        <form onSubmit={handleEmailSignIn} className="space-y-4">
          <div className="space-y-2">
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

          <div className="space-y-2">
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

          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Entrando...
              </>
            ) : (
              "Entrar"
            )}
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">ou</span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full gap-2"
          onClick={handleGoogleSignIn}
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.5-1.73 4.4-5.27 4.4-3.17 0-5.75-2.62-5.75-5.85s2.58-5.85 5.75-5.85c1.8 0 3.01.77 3.7 1.43l2.53-2.44C16.75 4.2 14.72 3.3 12.17 3.3 6.9 3.3 2.63 7.57 2.63 12.63S6.9 21.96 12.17 21.96c5.55 0 9.23-3.9 9.23-9.39 0-.63-.07-1.1-.15-1.47Z"
            />
          </svg>
          Continuar com Google
        </Button>

        <p className="text-center text-xs text-muted-foreground">
          Ainda não tem conta?{" "}
          <Link href="/cadastro" className="font-medium text-primary">
            Criar conta de proprietário
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}

export default SignInForm

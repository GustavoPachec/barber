"use client"

import { Loader2, LockIcon, MailIcon, PhoneIcon, UserIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/src/app/_components/ui/button"
import { Card, CardContent } from "@/src/app/_components/ui/card"
import { Input } from "@/src/app/_components/ui/input"
import { Label } from "@/src/app/_components/ui/label"
import { signIn, signUp } from "@/src/lib/auth/client"
import { resolvePostLoginPath } from "@/src/modules/auth/post-login"
import { completeClientRegistration } from "@/src/modules/clients/auth-actions"

const GoogleIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="currentColor"
      d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.5-1.73 4.4-5.27 4.4-3.17 0-5.75-2.62-5.75-5.85s2.58-5.85 5.75-5.85c1.8 0 3.01.77 3.7 1.43l2.53-2.44C16.75 4.2 14.72 3.3 12.17 3.3 6.9 3.3 2.63 7.57 2.63 12.63S6.9 21.96 12.17 21.96c5.55 0 9.23-3.9 9.23-9.39 0-.63-.07-1.1-.15-1.47Z"
    />
  </svg>
)

interface ClientSignUpFormProps {
  organizationSlug: string
  organizationName: string
  mode: "signup" | "complete"
  defaultName?: string | null
  defaultEmail?: string | null
}

export const ClientSignUpForm = ({
  organizationSlug,
  organizationName,
  mode,
  defaultName,
  defaultEmail,
}: ClientSignUpFormProps) => {
  const router = useRouter()
  const [name, setName] = useState(defaultName ?? "")
  const [phone, setPhone] = useState("")
  const [email, setEmail] = useState(defaultEmail ?? "")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const finishRegistration = async () => {
    const result = await completeClientRegistration({
      organizationSlug,
      name: name.trim(),
      phone,
    })

    if ("error" in result) {
      setError(result.error ?? "Não foi possível concluir o cadastro.")
      return false
    }

    return true
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError("Informe seu nome.")
      return
    }

    if (phone.replace(/\D/g, "").length < 10) {
      setError("Informe um telefone válido com DDD.")
      return
    }

    setIsLoading(true)

    if (mode === "signup") {
      if (password.length < 8) {
        setIsLoading(false)
        setError("A senha deve ter pelo menos 8 caracteres.")
        return
      }

      if (password !== confirmPassword) {
        setIsLoading(false)
        setError("As senhas não conferem.")
        return
      }

      const signUpResult = await signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        username: phone.replace(/\D/g, ""),
        displayUsername: phone,
      })

      if (signUpResult.error) {
        setIsLoading(false)
        setError(
          signUpResult.error.message ??
            "Não foi possível criar a conta. Talvez este e-mail já esteja em uso.",
        )
        return
      }
    }

    const completed = await finishRegistration()
    setIsLoading(false)

    if (!completed) {
      return
    }

    router.push("/agendamentos")
    router.refresh()
  }

  const handleGoogle = async () => {
    setError(null)
    await signIn.social({
      provider: "google",
      callbackURL: `/cadastro?complete=1`,
    })
  }

  return (
    <Card className="w-full max-w-md border-border/60 shadow-xl">
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <UserIcon className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">
            {mode === "complete" ? "Complete seu cadastro" : "Criar conta"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {mode === "complete"
              ? `Falta pouco para você agendar na ${organizationName}.`
              : `Cadastre-se como cliente da ${organizationName}.`}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="client-name">Nome</Label>
            <Input
              id="client-name"
              autoComplete="name"
              placeholder="Seu nome"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={120}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-phone">Telefone / WhatsApp</Label>
            <div className="relative">
              <PhoneIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="client-phone"
                type="tel"
                autoComplete="tel"
                placeholder="(11) 99999-9999"
                className="pl-9"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
                maxLength={30}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Você poderá entrar com este telefone e senha.
            </p>
          </div>

          {mode === "signup" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="client-email">E-mail</Label>
                <div className="relative">
                  <MailIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="client-email"
                    type="email"
                    autoComplete="email"
                    placeholder="voce@email.com"
                    className="pl-9"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="client-password">Senha</Label>
                  <div className="relative">
                    <LockIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="client-password"
                      type="password"
                      autoComplete="new-password"
                      placeholder="Mínimo 8"
                      className="pl-9"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                      minLength={8}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="client-confirm-password">Confirmar</Label>
                  <Input
                    id="client-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repita"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    required
                    minLength={8}
                  />
                </div>
              </div>
            </>
          )}

          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : mode === "complete" ? (
              "Concluir cadastro"
            ) : (
              "Criar conta e continuar"
            )}
          </Button>
        </form>

        {mode === "signup" && (
          <>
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
              onClick={handleGoogle}
              disabled={isLoading}
            >
              <GoogleIcon />
              Continuar com Google
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              Já tem conta?{" "}
              <Link
                href="/entrar"
                className="font-medium text-primary"
              >
                Entrar
              </Link>
            </p>
          </>
        )}
      </CardContent>
    </Card>
  )
}

interface ClientLoginFormProps {
  organizationName: string
  variant?: "client" | "admin"
}

export const ClientLoginForm = ({
  organizationName,
  variant = "client",
}: ClientLoginFormProps) => {
  const router = useRouter()
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setIsLoading(true)

    const trimmedIdentifier = identifier.trim()
    const result = trimmedIdentifier.includes("@")
      ? await signIn.email({
          email: trimmedIdentifier.toLowerCase(),
          password,
        })
      : await signIn.username({
          username: trimmedIdentifier.replace(/\D/g, ""),
          password,
        })

    setIsLoading(false)

    if (result.error) {
      setError(result.error.message ?? "Telefone/e-mail ou senha inválidos.")
      return
    }

    const path = await resolvePostLoginPath()
    router.push(path)
    router.refresh()
  }

  const handleGoogle = async () => {
    setError(null)
    await signIn.social({
      provider: "google",
      callbackURL: `/painel`,
    })
  }

  return (
    <Card className="w-full max-w-md border-border/60 shadow-xl">
      <CardContent className="space-y-6 p-6 sm:p-8">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <LockIcon className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-2xl font-bold">Entrar</h1>
          <p className="text-sm text-muted-foreground">
            {variant === "admin"
              ? `Acesse o painel da ${organizationName}.`
              : `Acesse sua conta para acompanhar agendamentos.`}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="client-login-identifier">E-mail ou telefone</Label>
            <Input
              id="client-login-identifier"
              autoComplete="username"
              placeholder="voce@email.com ou (11) 99999-9999"
              value={identifier}
              onChange={(event) => setIdentifier(event.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="client-login-password">Senha</Label>
            <div className="relative">
              <LockIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="client-login-password"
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
          onClick={handleGoogle}
          disabled={isLoading}
        >
          <GoogleIcon />
          Continuar com Google
        </Button>

        {variant === "client" ? (
          <p className="text-center text-xs text-muted-foreground">
            Ainda não tem conta?{" "}
            <Link href="/cadastro" className="font-medium text-primary">
              Criar conta
            </Link>
          </p>
        ) : (
          <p className="text-center text-xs text-muted-foreground">
            Acesso restrito ao proprietário da barbearia.
          </p>
        )}
      </CardContent>
    </Card>
  )
}

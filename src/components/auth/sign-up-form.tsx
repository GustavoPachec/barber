"use client"

import { Loader2, LockIcon, MailIcon, UserPlusIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { Button } from "@/src/app/_components/ui/button"
import AuthCard from "@/src/components/auth/auth-card"
import FanOpenLink from "@/src/components/auth/fan-open-link"
import GoogleIcon from "@/src/components/auth/google-icon"
import { Input } from "@/src/app/_components/ui/input"
import { Label } from "@/src/app/_components/ui/label"
import { signIn, signUp } from "@/src/lib/auth/client"

const SignUpForm = () => {
  const router = useRouter()
  const [name, setName] = useState("")
  const [organizationName, setOrganizationName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSignUp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError("As senhas não conferem.")
      return
    }

    if (organizationName.trim().length < 2) {
      setError("Informe o nome da barbearia.")
      return
    }

    if (password.length < 8) {
      setError("A senha deve ter pelo menos 8 caracteres.")
      return
    }

    setIsLoading(true)

    const result = await signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
    })

    setIsLoading(false)

    if (result.error) {
      setError(result.error.message ?? "Não foi possível criar a conta.")
      return
    }

    router.push(
      `/criar-barbearia?name=${encodeURIComponent(organizationName.trim())}`,
    )
    router.refresh()
  }

  const handleGoogleSignIn = async () => {
    setError(null)
    await signIn.social({
      provider: "google",
      callbackURL: "/criar-barbearia",
    })
  }

  return (
    <AuthCard
      icon={<UserPlusIcon className="h-5 w-5" />}
      eyebrow="FSW / Novo proprietário"
      title="Criar conta de proprietário"
      description="Cadastre-se para criar e gerenciar sua barbearia."
      index="02"
      className="max-w-xl"
    >
      <form
        id="owner-signup-form"
        onSubmit={handleSignUp}
        className="space-y-3"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:max-w-[260px]">
            <Label htmlFor="name">Nome</Label>
            <Input
              id="name"
              autoComplete="name"
              placeholder="Seu nome"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              maxLength={120}
            />
          </div>

          <div className="space-y-1.5 sm:max-w-[260px]">
            <Label htmlFor="organization-name">Nome da barbearia</Label>
            <Input
              id="organization-name"
              placeholder="Barbearia Alpha"
              value={organizationName}
              onChange={(event) => setOrganizationName(event.target.value)}
              required
              minLength={2}
              maxLength={120}
            />
          </div>
        </div>

        <div className="space-y-1.5 sm:max-w-[420px]">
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

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5 sm:max-w-[260px]">
            <Label htmlFor="password">Senha</Label>
            <div className="relative">
              <LockIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="Mínimo de 8 caracteres"
                className="pl-9"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={8}
              />
            </div>
          </div>

          <div className="space-y-1.5 sm:max-w-[260px]">
            <Label htmlFor="confirm-password">Confirmar senha</Label>
            <Input
              id="confirm-password"
              type="password"
              autoComplete="new-password"
              placeholder="Repita a senha"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              required
              minLength={8}
            />
          </div>
        </div>

        {error && (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
      </form>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button
            type="submit"
            form="owner-signup-form"
            className="w-full px-6 sm:w-auto"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Criando conta...
              </>
            ) : (
              "Criar conta"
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

        <p className="text-center text-xs text-muted-foreground sm:text-right">
          Já tem conta?{" "}
          <FanOpenLink
            href="/entrar"
            direction="left"
            className="font-medium text-primary"
          >
            Entrar
          </FanOpenLink>
        </p>
      </div>
    </AuthCard>
  )
}

export default SignUpForm

"use client"

import { ClockIcon, ScissorsIcon, UserRoundIcon } from "lucide-react"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"
import { cn } from "@/src/app/_lib/utils"

interface AuthStageProps {
  children: React.ReactNode
}

export const AuthStage = ({ children }: AuthStageProps) => {
  const pathname = usePathname()
  const isSignUp = pathname === "/cadastro"
  const [leavingDirection, setLeavingDirection] = useState<
    "left" | "right" | null
  >(null)

  useEffect(() => {
    const onStageTransition = (event: Event) => {
      const detail = (event as CustomEvent<{ direction?: "left" | "right" }>)
        .detail
      setLeavingDirection(detail?.direction ?? "right")
    }
    window.addEventListener("auth:stage-transition", onStageTransition)
    return () =>
      window.removeEventListener("auth:stage-transition", onStageTransition)
  }, [])

  useEffect(() => {
    setLeavingDirection(null)
  }, [pathname])

  return (
    <div
      className={cn(
        "relative z-10 grid w-full max-w-5xl items-center gap-8",
        isSignUp
          ? "lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]"
          : "lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]",
      )}
    >
      <div
        className={cn(
          "auth-stage-card flex w-full justify-center",
          isSignUp
            ? "auth-entering-right lg:order-2"
            : "auth-entering-left lg:order-1",
          leavingDirection === "right" && "auth-leaving-right",
          leavingDirection === "left" && "auth-leaving-left",
        )}
      >
        {children}
      </div>

      <aside
        className={cn(
          "hidden lg:block",
          isSignUp ? "lg:order-1" : "lg:order-2",
        )}
      >
        <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/30 p-7 text-right shadow-2xl backdrop-blur-md">
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-20 -left-10 h-52 w-52 rounded-full bg-accent/20 blur-3xl"
          />

          <div className="relative">
            <Image
              src="/logo.png"
              alt=""
              width={210}
              height={40}
              className={cn(
                "h-auto w-44 drop-shadow-[0_0_20px_hsl(var(--primary)/0.5)]",
                isSignUp ? "mr-auto" : "ml-auto",
              )}
            />

            <h2
              className={cn(
                "mt-6 text-2xl font-bold tracking-tight xl:text-3xl",
                isSignUp && "text-left",
              )}
            >
              Sua barbearia,
              <br />
              do seu jeito.
            </h2>
            <p
              className={cn(
                "mt-4 text-sm leading-relaxed text-muted-foreground",
                isSignUp && "text-left",
              )}
            >
              Agendamentos, equipe e clientes em um só lugar. Cuide da operação
              enquanto a navalha faz o resto.
            </p>

            <div
              className={cn(
                "mt-7 flex flex-wrap gap-2",
                isSignUp ? "justify-start" : "justify-end",
              )}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs text-primary">
                <ScissorsIcon className="h-3.5 w-3.5" />
                Serviços
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs text-primary">
                <ClockIcon className="h-3.5 w-3.5" />
                Agenda
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs text-primary">
                <UserRoundIcon className="h-3.5 w-3.5" />
                Clientes
              </span>
            </div>

            <div
              className={cn(
                "mt-8 h-px bg-gradient-to-r from-primary/50 to-transparent",
                !isSignUp && "bg-gradient-to-l",
              )}
            />
            <p className="mt-4 text-xs uppercase tracking-[0.2em] text-muted-foreground">
              FSW Barber
            </p>
          </div>
        </div>
      </aside>
    </div>
  )
}

export default AuthStage

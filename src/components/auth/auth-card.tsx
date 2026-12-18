import type { ReactNode } from "react"
import { cn } from "@/src/app/_lib/utils"

interface AuthCardProps {
  icon: ReactNode
  eyebrow: string
  title: string
  description: string
  index: string
  className?: string
  children: ReactNode
}

export const AuthCard = ({
  icon,
  eyebrow,
  title,
  description,
  index,
  className,
  children,
}: AuthCardProps) => {
  return (
    <div className={cn("auth-card w-full", className)}>
      <span aria-hidden className="auth-card-rail" />

      <div className="relative space-y-5 p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 border-b border-border/60 pb-5">
          <div className="flex min-w-0 items-start gap-3">
            <span className="auth-card-mark">{icon}</span>
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-primary">
                {eyebrow}
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                {title}
              </h1>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {description}
              </p>
            </div>
          </div>

          <span aria-hidden className="auth-card-index">
            {index}
          </span>
        </div>

        {children}

        <div className="auth-card-foot">
          <span>FSW Barber</span>
          <span>Owner console</span>
        </div>
      </div>
    </div>
  )
}

export default AuthCard

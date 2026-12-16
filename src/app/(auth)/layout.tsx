import { ScissorsIcon } from "lucide-react"
import Link from "next/link"

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="relative flex min-h-full items-center justify-center overflow-hidden bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-[36rem] -translate-x-1/2 rounded-full bg-primary/15 blur-[100px]"
      />

      <Link
        href="/"
        className="absolute left-4 top-4 flex items-center gap-2 text-sm font-semibold transition-opacity hover:opacity-80 sm:left-6 sm:top-6"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <ScissorsIcon className="h-4 w-4" />
        </span>
        FSW Barber
      </Link>

      <div className="relative flex w-full max-w-2xl animate-fade-in-soft justify-center">{children}</div>
    </div>
  )
}

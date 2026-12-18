import Image from "next/image"
import Link from "next/link"
import AuthStage from "@/src/components/auth/auth-stage"
import AmbientBackground from "@/src/components/ui/ambient-background"

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <div className="relative flex min-h-full items-center justify-center overflow-hidden bg-background p-4 sm:p-6 lg:p-10">
      <AmbientBackground />

      <Link
        href="/"
        className="absolute right-4 top-4 z-20 transition-opacity hover:opacity-80 sm:right-6 sm:top-6"
      >
        <Image
          src="/logo.png"
          alt="FSW Barber"
          width={105}
          height={20}
          priority
          className="h-auto w-24 drop-shadow-[0_0_14px_hsl(var(--primary)/0.45)] sm:w-28"
        />
      </Link>

      <AuthStage>{children}</AuthStage>
    </div>
  )
}

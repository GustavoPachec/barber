import { ScissorsIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Badge } from "@/src/app/_components/ui/badge"
import DashboardNav from "@/src/components/dashboard/dashboard-nav"
import SignOutButton from "@/src/components/dashboard/sign-out-button"
import { requireOrganizationContextBySlug } from "@/src/lib/auth/session"
import { organizationThemeStyle } from "@/src/lib/theme"
import { getOrganizationBySlug } from "@/src/modules/organizations/queries"

export default async function DashboardLayout(
  props: Readonly<{
    children: React.ReactNode
    params: Promise<{ slug: string }>
  }>,
) {
  const params = await props.params

  const { children } = props

  const { session, membership } = await requireOrganizationContextBySlug(
    params.slug,
  )
  const organization = await getOrganizationBySlug(membership.organizationSlug)

  return (
    <div
      className="flex min-h-screen bg-background"
      style={organization ? organizationThemeStyle(organization) : undefined}
    >
      <aside className="hidden w-64 flex-col border-r border-border/60 bg-card/40 p-4 lg:flex">
        <Link
          href={`/painel/${membership.organizationSlug}/dashboard`}
          className="flex items-center gap-2 px-2 py-1"
        >
          <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-lg bg-primary text-primary-foreground">
            {organization?.logoUrl ? (
              <Image
                src={organization.logoUrl}
                alt={membership.organizationName}
                width={32}
                height={32}
                className="h-8 w-8 object-cover"
              />
            ) : (
              <ScissorsIcon className="h-4 w-4" />
            )}
          </span>
          <span className="truncate font-bold">
            {membership.organizationName}
          </span>
        </Link>

        <div className="mt-6 rounded-lg border border-border/60 bg-background/60 p-3">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Organização
          </p>
          <p className="mt-1 truncate text-sm font-semibold">
            {membership.organizationName}
          </p>
          <Badge variant="secondary" className="mt-2 text-xs">
            {membership.roleName}
          </Badge>
        </div>

        <div className="mt-6">
          <DashboardNav organizationSlug={membership.organizationSlug} />
        </div>

        <div className="mt-auto border-t border-border/60 pt-4">
          <p className="truncate px-3 text-xs text-muted-foreground">
            {session.user.email}
          </p>
          <SignOutButton />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-border/60 bg-background/95 px-4 py-3 backdrop-blur lg:px-8">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                Painel
              </p>
              <h1 className="truncate text-sm font-semibold sm:text-base">
                {membership.organizationName}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden max-w-[240px] truncate text-xs text-muted-foreground sm:block">
                {session.user.email}
              </span>
              <SignOutButton />
            </div>
          </div>

          <div className="mt-3 lg:hidden">
            <DashboardNav
              organizationSlug={membership.organizationSlug}
              horizontal
            />
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 animate-fade-in-soft">{children}</main>
      </div>
    </div>
  )
}

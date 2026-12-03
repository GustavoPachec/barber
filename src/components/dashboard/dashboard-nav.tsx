"use client"

import {
  BarChart3Icon,
  CalendarIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
  MessageSquareIcon,
  PackageIcon,
  ScissorsIcon,
  ShoppingCartIcon,
  SparklesIcon,
  UsersIcon,
  UserSquare2Icon,
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/src/app/_lib/utils"

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
  { href: "/agenda", label: "Agenda", icon: CalendarIcon },
  { href: "/clientes", label: "Clientes", icon: UsersIcon },
  {
    href: "/profissionais",
    label: "Profissionais",
    icon: UserSquare2Icon,
  },
  { href: "/servicos", label: "Serviços", icon: ScissorsIcon },
  { href: "/financeiro", label: "Financeiro", icon: CreditCardIcon },
  { href: "/estoque", label: "Estoque", icon: PackageIcon },
  { href: "/vendas", label: "Vendas", icon: ShoppingCartIcon },
  { href: "/relatorios", label: "Relatórios", icon: BarChart3Icon },
  { href: "/conversas", label: "Conversas", icon: MessageSquareIcon },
  { href: "/assistente", label: "Assistente", icon: SparklesIcon },
]

interface DashboardNavProps {
  organizationSlug: string
  horizontal?: boolean
}

const DashboardNav = ({
  organizationSlug,
  horizontal = false,
}: DashboardNavProps) => {
  const pathname = usePathname()
  const basePath = `/painel/${organizationSlug}`

  return (
    <nav
      className={cn(
        horizontal
          ? "flex gap-1 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden"
          : "flex flex-col gap-1",
      )}
    >
      {links.map((link) => {
        const Icon = link.icon
        const href = `${basePath}${link.href}`
        const isActive =
          pathname === href || pathname.startsWith(`${href}/`)

        return (
          <Link
            key={link.href}
            href={href}
            className={cn(
              "flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
              isActive
                ? "bg-primary/10 font-medium text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{link.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export default DashboardNav

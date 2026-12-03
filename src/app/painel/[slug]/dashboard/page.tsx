import { and, asc, count, eq, gte, isNull, lte, sql, sum } from "drizzle-orm"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import {
  ArrowRightIcon,
  CalendarIcon,
  CircleDollarSignIcon,
  ClockIcon,
  PackageIcon,
  ScissorsIcon,
  TrendingDownIcon,
  TrendingUpIcon,
  UsersIcon,
} from "lucide-react"
import Link from "next/link"
import { Badge } from "@/src/app/_components/ui/badge"
import { Button } from "@/src/app/_components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"
import {
  hasPermission,
  requireOrganizationContext,
} from "@/src/lib/auth/session"
import { db } from "@/src/lib/db"
import {
  appointments,
  clients,
  financialTransactions,
  products,
  professionals,
} from "@/src/lib/db/schema"

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

const toNumber = (value: string | null | undefined) => Number(value ?? 0)

const statusLabels: Record<string, string> = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmado",
  IN_PROGRESS: "Em andamento",
  COMPLETED: "Finalizado",
  CANCELLED: "Cancelado",
  NO_SHOW: "Faltou",
  EXPIRED: "Expirado",
}

const DashboardPage = async () => {
  const { session, membership } = await requireOrganizationContext()
  const canRead = await hasPermission(
    session.user.id,
    membership.organizationId,
    "dashboard:read",
  )

  if (!canRead) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Acesso restrito</CardTitle>
          <CardDescription>
            Seu perfil não possui permissão para visualizar o dashboard.
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  const organizationId = membership.organizationId
  const now = new Date()
  const startOfToday = new Date(now)
  startOfToday.setHours(0, 0, 0, 0)
  const endOfToday = new Date(now)
  endOfToday.setHours(23, 59, 59, 999)
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  const [
    todayRevenueRow,
    monthRevenueRow,
    monthExpenseRow,
    todayAppointmentsRow,
    pendingAppointmentsRow,
    clientsRow,
    lowStockRow,
    completedMonthRow,
  ] = await Promise.all([
    db
      .select({ value: sum(financialTransactions.amount) })
      .from(financialTransactions)
      .where(
        and(
          eq(financialTransactions.organizationId, organizationId),
          eq(financialTransactions.type, "INCOME"),
          eq(financialTransactions.status, "COMPLETED"),
          gte(financialTransactions.paidAt, startOfToday),
          lte(financialTransactions.paidAt, endOfToday),
        ),
      ),
    db
      .select({ value: sum(financialTransactions.amount) })
      .from(financialTransactions)
      .where(
        and(
          eq(financialTransactions.organizationId, organizationId),
          eq(financialTransactions.type, "INCOME"),
          eq(financialTransactions.status, "COMPLETED"),
          gte(financialTransactions.paidAt, startOfMonth),
        ),
      ),
    db
      .select({ value: sum(financialTransactions.amount) })
      .from(financialTransactions)
      .where(
        and(
          eq(financialTransactions.organizationId, organizationId),
          eq(financialTransactions.type, "EXPENSE"),
          eq(financialTransactions.status, "COMPLETED"),
          gte(financialTransactions.paidAt, startOfMonth),
        ),
      ),
    db
      .select({ value: count() })
      .from(appointments)
      .where(
        and(
          eq(appointments.organizationId, organizationId),
          gte(appointments.startsAt, startOfToday),
          lte(appointments.startsAt, endOfToday),
        ),
      ),
    db
      .select({ value: count() })
      .from(appointments)
      .where(
        and(
          eq(appointments.organizationId, organizationId),
          eq(appointments.status, "PENDING"),
          gte(appointments.startsAt, now),
        ),
      ),
    db
      .select({ value: count() })
      .from(clients)
      .where(
        and(
          eq(clients.organizationId, organizationId),
          isNull(clients.deletedAt),
        ),
      ),
    db
      .select({ value: count() })
      .from(products)
      .where(
        and(
          eq(products.organizationId, organizationId),
          isNull(products.deletedAt),
          sql`${products.quantity} <= ${products.minimumStock}`,
        ),
      ),
    db
      .select({ value: count() })
      .from(appointments)
      .where(
        and(
          eq(appointments.organizationId, organizationId),
          eq(appointments.status, "COMPLETED"),
          gte(appointments.startsAt, startOfMonth),
        ),
      ),
  ])

  const todayRevenue = toNumber(todayRevenueRow[0]?.value)
  const monthRevenue = toNumber(monthRevenueRow[0]?.value)
  const monthExpense = toNumber(monthExpenseRow[0]?.value)
  const estimatedProfit = monthRevenue - monthExpense
  const todayAppointments = Number(todayAppointmentsRow[0]?.value ?? 0)
  const pendingAppointments = Number(pendingAppointmentsRow[0]?.value ?? 0)
  const totalClients = Number(clientsRow[0]?.value ?? 0)
  const lowStock = Number(lowStockRow[0]?.value ?? 0)
  const completedMonth = Number(completedMonthRow[0]?.value ?? 0)
  const averageTicket =
    completedMonth > 0 ? monthRevenue / completedMonth : monthRevenue

  const upcomingAppointments = await db
    .select({
      id: appointments.id,
      startsAt: appointments.startsAt,
      status: appointments.status,
      total: appointments.total,
      clientName: clients.name,
      professionalName: professionals.name,
    })
    .from(appointments)
    .innerJoin(clients, eq(appointments.clientId, clients.id))
    .innerJoin(professionals, eq(appointments.professionalId, professionals.id))
    .where(
      and(
        eq(appointments.organizationId, organizationId),
        gte(appointments.startsAt, startOfToday),
      ),
    )
    .orderBy(asc(appointments.startsAt))
    .limit(5)

  const metrics = [
    {
      label: "Faturamento hoje",
      value: currencyFormatter.format(todayRevenue),
      hint: "Receitas confirmadas",
      icon: CircleDollarSignIcon,
    },
    {
      label: "Faturamento mês",
      value: currencyFormatter.format(monthRevenue),
      hint: "Receitas confirmadas",
      icon: TrendingUpIcon,
    },
    {
      label: "Despesas mês",
      value: currencyFormatter.format(monthExpense),
      hint: "Saídas confirmadas",
      icon: TrendingDownIcon,
    },
    {
      label: "Lucro estimado",
      value: currencyFormatter.format(estimatedProfit),
      hint: "Receitas - despesas",
      icon: CircleDollarSignIcon,
    },
    {
      label: "Agendamentos hoje",
      value: String(todayAppointments),
      hint: `${pendingAppointments} pendentes`,
      icon: CalendarIcon,
    },
    {
      label: "Ticket médio",
      value: currencyFormatter.format(averageTicket),
      hint: `${completedMonth} atendimentos no mês`,
      icon: ScissorsIcon,
    },
    {
      label: "Clientes",
      value: String(totalClients),
      hint: "Base ativa",
      icon: UsersIcon,
    },
    {
      label: "Estoque baixo",
      value: String(lowStock),
      hint: "Produtos no mínimo",
      icon: PackageIcon,
    },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-muted-foreground">
            Olá, {session.user.name ?? "bem-vindo"}.
          </p>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Visão geral da barbearia
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {format(now, "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
        </div>

        <Button asChild>
          <Link href={`/painel/${membership.organizationSlug}/agenda`}>
            Ver agenda
            <ArrowRightIcon className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon

          return (
            <Card key={metric.label} className="border-border/60">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      {metric.label}
                    </p>
                    <p className="mt-2 truncate text-2xl font-bold">
                      {metric.value}
                    </p>
                    <p className="mt-1 truncate text-xs text-muted-foreground">
                      {metric.hint}
                    </p>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <Card className="border-border/60">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg">Próximos agendamentos</CardTitle>
            <CardDescription>
              Compromissos de hoje em ordem de horário.
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link
              href={`/painel/${membership.organizationSlug}/agenda`}
            >Abrir agenda</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {upcomingAppointments.length === 0 ? (
            <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-border/60">
              <p className="text-sm text-muted-foreground">
                Nenhum agendamento para hoje.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-border/60 p-3 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <ClockIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">
                        {appointment.clientName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {appointment.professionalName} ·{" "}
                        {format(appointment.startsAt, "HH:mm")}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Badge
                      variant={
                        appointment.status === "CONFIRMED"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {statusLabels[appointment.status] ?? appointment.status}
                    </Badge>
                    <span className="text-sm font-semibold">
                      {currencyFormatter.format(Number(appointment.total))}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default DashboardPage

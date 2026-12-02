import "dotenv/config"
import { sql } from "drizzle-orm"
import { client, db } from "./index"

const checks = [
  {
    name: "appointments.client",
    query: `
      select count(*)::int as count
      from appointments a
      join clients c on c.id = a.client_id
      where c.organization_id <> a.organization_id
    `,
  },
  {
    name: "appointments.professional",
    query: `
      select count(*)::int as count
      from appointments a
      join professionals p on p.id = a.professional_id
      where p.organization_id <> a.organization_id
    `,
  },
  {
    name: "appointment_items.appointment",
    query: `
      select count(*)::int as count
      from appointment_items ai
      join appointments a on a.id = ai.appointment_id
      where a.organization_id <> ai.organization_id
    `,
  },
  {
    name: "appointment_items.service",
    query: `
      select count(*)::int as count
      from appointment_items ai
      join services s on s.id = ai.service_id
      where s.organization_id <> ai.organization_id
    `,
  },
  {
    name: "payments.appointment",
    query: `
      select count(*)::int as count
      from payments p
      join appointments a on a.id = p.appointment_id
      where a.organization_id <> p.organization_id
    `,
  },
  {
    name: "payments.sale",
    query: `
      select count(*)::int as count
      from payments p
      join sales s on s.id = p.sale_id
      where s.organization_id <> p.organization_id
    `,
  },
  {
    name: "financial_transactions.references",
    query: `
      select count(*)::int as count
      from financial_transactions ft
      left join payments p on p.id = ft.payment_id
      left join appointments a on a.id = ft.appointment_id
      left join sales s on s.id = ft.sale_id
      left join cash_registers cr on cr.id = ft.cash_register_id
      where
        (p.id is not null and p.organization_id <> ft.organization_id)
        or (a.id is not null and a.organization_id <> ft.organization_id)
        or (s.id is not null and s.organization_id <> ft.organization_id)
        or (cr.id is not null and cr.organization_id <> ft.organization_id)
    `,
  },
  {
    name: "stock_movements.product",
    query: `
      select count(*)::int as count
      from stock_movements sm
      join products p on p.id = sm.product_id
      where p.organization_id <> sm.organization_id
    `,
  },
  {
    name: "sale_items.references",
    query: `
      select count(*)::int as count
      from sale_items si
      join sales s on s.id = si.sale_id
      join products p on p.id = si.product_id
      where s.organization_id <> si.organization_id
         or p.organization_id <> si.organization_id
    `,
  },
  {
    name: "commission_entries.references",
    query: `
      select count(*)::int as count
      from commission_entries ce
      join appointments a on a.id = ce.appointment_id
      join professionals p on p.id = ce.professional_id
      where a.organization_id <> ce.organization_id
         or p.organization_id <> ce.organization_id
    `,
  },
  {
    name: "whatsapp_conversations.references",
    query: `
      select count(*)::int as count
      from whatsapp_conversations wc
      join whatsapp_instances wi on wi.id = wc.instance_id
      left join clients c on c.id = wc.client_id
      where wi.organization_id <> wc.organization_id
         or (c.id is not null and c.organization_id <> wc.organization_id)
    `,
  },
  {
    name: "ai_memories.client",
    query: `
      select count(*)::int as count
      from ai_memories am
      join clients c on c.id = am.client_id
      where c.organization_id <> am.organization_id
    `,
  },
] as const

const main = async () => {
  let failures = 0

  for (const check of checks) {
    const rows = await db.execute(sql.raw(check.query))
    const total = Number(rows[0]?.count ?? 0)

    if (total > 0) {
      failures += 1
      console.error(`FALHA ${check.name}: ${total} registro(s) cruzando tenant`)
    } else {
      console.log(`OK ${check.name}`)
    }
  }

  if (failures > 0) {
    throw new Error(
      `Isolamento multi-tenant falhou em ${failures} verificação(ões)`,
    )
  }

  console.log("Isolamento multi-tenant validado.")
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await client.end()
  })

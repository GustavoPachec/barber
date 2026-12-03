import { and, asc, eq, isNull } from "drizzle-orm"
import { db } from "@/src/lib/db"
import { services } from "@/src/lib/db/schema"

export const listServices = async (organizationId: string) => {
  return db
    .select()
    .from(services)
    .where(
      and(
        eq(services.organizationId, organizationId),
        isNull(services.deletedAt),
      ),
    )
    .orderBy(asc(services.name))
}

export const getService = async (organizationId: string, serviceId: string) => {
  const [service] = await db
    .select()
    .from(services)
    .where(
      and(
        eq(services.id, serviceId),
        eq(services.organizationId, organizationId),
        isNull(services.deletedAt),
      ),
    )
    .limit(1)

  return service ?? null
}

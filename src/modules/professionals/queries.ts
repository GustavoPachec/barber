import { and, asc, eq, isNull } from "drizzle-orm"
import { db } from "@/src/lib/db"
import { professionals, workingHours } from "@/src/lib/db/schema"

export const listProfessionals = async (organizationId: string) => {
  return db
    .select()
    .from(professionals)
    .where(
      and(
        eq(professionals.organizationId, organizationId),
        isNull(professionals.deletedAt),
      ),
    )
    .orderBy(asc(professionals.name))
}

export const getProfessional = async (
  organizationId: string,
  professionalId: string,
) => {
  const [professional] = await db
    .select()
    .from(professionals)
    .where(
      and(
        eq(professionals.id, professionalId),
        eq(professionals.organizationId, organizationId),
        isNull(professionals.deletedAt),
      ),
    )
    .limit(1)

  return professional ?? null
}

export const getWorkingHours = async (
  organizationId: string,
  professionalId: string,
) => {
  return db
    .select()
    .from(workingHours)
    .where(
      and(
        eq(workingHours.organizationId, organizationId),
        eq(workingHours.professionalId, professionalId),
      ),
    )
    .orderBy(asc(workingHours.weekday), asc(workingHours.startTime))
}

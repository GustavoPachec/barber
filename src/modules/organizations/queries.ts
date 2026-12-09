import { and, asc, eq, isNull } from "drizzle-orm"
import { db } from "@/src/lib/db"
import { organizations } from "@/src/lib/db/schema"

export const getOrganizationBySlug = async (slug: string) => {
  const [organization] = await db
    .select()
    .from(organizations)
    .where(and(eq(organizations.slug, slug), isNull(organizations.deletedAt)))
    .limit(1)

  return organization ?? null
}

export const getDefaultOrganizationSlug = async () => {
  const organization = await getDefaultOrganization()
  return organization?.slug ?? null
}

export const getDefaultOrganization = async () => {
  const configuredSlug = process.env.DEFAULT_ORGANIZATION_SLUG?.trim()

  if (configuredSlug) {
    const configured = await getOrganizationBySlug(configuredSlug)
    if (configured) {
      return configured
    }
  }

  const [organization] = await db
    .select()
    .from(organizations)
    .where(isNull(organizations.deletedAt))
    .orderBy(asc(organizations.createdAt))
    .limit(1)

  return organization ?? null
}

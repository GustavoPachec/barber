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
  const configuredSlug = process.env.DEFAULT_ORGANIZATION_SLUG?.trim()

  if (configuredSlug) {
    return configuredSlug
  }

  const [organization] = await db
    .select({ slug: organizations.slug })
    .from(organizations)
    .where(isNull(organizations.deletedAt))
    .orderBy(asc(organizations.createdAt))
    .limit(1)

  return organization?.slug ?? null
}

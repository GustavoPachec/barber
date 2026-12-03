"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import { requireSession } from "@/src/lib/auth/session"
import { db } from "@/src/lib/db"
import {
  memberships,
  organizations,
  permissions,
  rolePermissions,
  roles,
} from "@/src/lib/db/schema"
import { permissionDefinitions, rolePermissionMap } from "@/src/lib/permissions"

const createOrganizationSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug muito curto")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use apenas letras, números e hífen"),
})

export const createOrganization = async (formData: FormData) => {
  const session = await requireSession()
  const parsed = createOrganizationSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
  })

  if (!parsed.success) {
    redirect("/criar-barbearia?error=invalid")
  }

  const existingOrganization = await db
    .select({ id: organizations.id })
    .from(organizations)
    .where(eq(organizations.slug, parsed.data.slug))
    .limit(1)

  if (existingOrganization.length > 0) {
    redirect("/criar-barbearia?error=slug")
  }

  try {
    await db.transaction(async (tx) => {
      await tx
        .insert(permissions)
        .values(permissionDefinitions.map((permission) => ({ ...permission })))
        .onConflictDoNothing()

      const [organization] = await tx
        .insert(organizations)
        .values({
          name: parsed.data.name,
          slug: parsed.data.slug,
        })
        .returning()

      const [ownerRole, adminRole, barberRole] = await tx
        .insert(roles)
        .values([
          {
            organizationId: organization.id,
            key: "OWNER",
            name: "Proprietário",
            description: "Acesso completo à organização",
            isSystem: true,
          },
          {
            organizationId: organization.id,
            key: "ADMIN",
            name: "Administrador",
            description: "Gestão operacional da barbearia",
            isSystem: true,
          },
          {
            organizationId: organization.id,
            key: "BARBER",
            name: "Barbeiro",
            description: "Acesso à própria agenda e comissões",
            isSystem: true,
          },
        ])
        .returning()

      const rolesByKey = {
        OWNER: ownerRole,
        ADMIN: adminRole,
        BARBER: barberRole,
      } as const

      const permissionRows = await tx
        .select({ id: permissions.id, key: permissions.key })
        .from(permissions)

      const permissionByKey = new Map(
        permissionRows.map((permission) => [permission.key, permission]),
      )

      const rolePermissionValues = Object.entries(rolePermissionMap).flatMap(
        ([roleKey, permissionKeys]) =>
          permissionKeys.map((permissionKey) => ({
            organizationId: organization.id,
            roleId: rolesByKey[roleKey as keyof typeof rolesByKey].id,
            permissionId: permissionByKey.get(permissionKey)!.id,
          })),
      )

      await tx.insert(rolePermissions).values(rolePermissionValues)

      await tx.insert(memberships).values({
        organizationId: organization.id,
        userId: session.user.id,
        roleId: ownerRole.id,
        isActive: true,
      })
    })
  } catch (error) {
    console.error(error)
    redirect("/criar-barbearia?error=unknown")
  }

  revalidatePath(`/b/${parsed.data.slug}`)
  redirect(`/painel/${parsed.data.slug}/dashboard`)
}

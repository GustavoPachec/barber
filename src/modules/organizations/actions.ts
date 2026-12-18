"use server"

import { eq } from "drizzle-orm"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"
import {
  getMembershipBySlug,
  hasPermission,
  requireSession,
} from "@/src/lib/auth/session"
import { db } from "@/src/lib/db"
import {
  memberships,
  organizations,
  permissions,
  rolePermissions,
  roles,
} from "@/src/lib/db/schema"
import { permissionDefinitions, rolePermissionMap } from "@/src/lib/permissions"
import { DEFAULT_THEME_KEY, themeColorsOf } from "@/src/lib/theme"

const themeKeys = ["violet", "ocean", "rose"] as [string, ...string[]]

const createOrganizationSchema = z.object({
  name: z.string().trim().min(2, "Nome muito curto").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "Slug muito curto")
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Use apenas letras, números e hífen"),
  logoUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .default("")
    .refine(
      (v) => !v || v.startsWith("/uploads/") || /^https?:\/\//.test(v),
      "Foto inválida",
    ),
  phone: z.string().trim().max(30).optional().default(""),
  email: z
    .union([z.string().trim().email("E-mail inválido"), z.literal("")])
    .optional()
    .default(""),
  address: z.string().trim().max(200).optional().default(""),
  description: z.string().trim().max(600).optional().default(""),
  theme: z.enum(themeKeys).optional().default(DEFAULT_THEME_KEY),
})

const updateOrganizationSchema = createOrganizationSchema
  .omit({ slug: true })
  .extend({
    organizationSlug: z.string().trim().min(1),
  })

export const createOrganization = async (formData: FormData) => {
  const session = await requireSession()
  const parsed = createOrganizationSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    logoUrl: formData.get("logoUrl"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    address: formData.get("address"),
    description: formData.get("description"),
    theme: formData.get("theme"),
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

      const themeColors = themeColorsOf(parsed.data.theme)

      const [organization] = await tx
        .insert(organizations)
        .values({
          name: parsed.data.name,
          slug: parsed.data.slug,
          logoUrl: parsed.data.logoUrl || null,
          phone: parsed.data.phone || null,
          email: parsed.data.email || null,
          address: parsed.data.address || null,
          description: parsed.data.description || null,
          primaryColor: themeColors.primaryColor,
          secondaryColor: themeColors.secondaryColor,
          accentColor: themeColors.accentColor,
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

  revalidatePath(`/barbearia/${parsed.data.slug}`)
  redirect(`/painel/${parsed.data.slug}/dashboard`)
}

export const updateOrganizationSettings = async (formData: FormData) => {
  const session = await requireSession()
  const rawSlug = String(formData.get("organizationSlug") ?? "").trim()
  const parsed = updateOrganizationSchema.safeParse({
    organizationSlug: formData.get("organizationSlug"),
    name: formData.get("name"),
    logoUrl: formData.get("logoUrl"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    address: formData.get("address"),
    description: formData.get("description"),
    theme: formData.get("theme"),
  })

  if (!parsed.success) {
    redirect(
      rawSlug
        ? `/painel/${rawSlug}/configuracoes?error=invalid`
        : "/painel",
    )
  }

  const membership = await getMembershipBySlug(
    session.user.id,
    parsed.data.organizationSlug,
  )

  if (!membership) {
    redirect("/painel")
  }

  const allowed = await hasPermission(
    session.user.id,
    membership.organizationId,
    "settings:write",
  )

  if (!allowed) {
    redirect(
      `/painel/${parsed.data.organizationSlug}/configuracoes?error=permission`,
    )
  }

  const themeColors = themeColorsOf(parsed.data.theme)

  await db
    .update(organizations)
    .set({
      name: parsed.data.name,
      logoUrl: parsed.data.logoUrl || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      address: parsed.data.address || null,
      description: parsed.data.description || null,
      primaryColor: themeColors.primaryColor,
      secondaryColor: themeColors.secondaryColor,
      accentColor: themeColors.accentColor,
      updatedAt: new Date(),
    })
    .where(eq(organizations.id, membership.organizationId))

  revalidatePath(`/barbearia/${parsed.data.organizationSlug}`)
  revalidatePath(
    `/painel/${parsed.data.organizationSlug}/configuracoes`,
  )
  redirect(
    `/painel/${parsed.data.organizationSlug}/configuracoes?success=1`,
  )
}

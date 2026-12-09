import { and, asc, eq, isNull } from "drizzle-orm"
import { headers } from "next/headers"
import { notFound, redirect } from "next/navigation"
import { db } from "@/src/lib/db"
import {
  memberships,
  organizations,
  permissions,
  rolePermissions,
  roles,
} from "@/src/lib/db/schema"
import type { PermissionKey, RoleKey } from "@/src/lib/permissions"
import { getDefaultOrganization } from "@/src/modules/organizations/queries"
import { auth } from "."

export const getSession = async () => {
  return auth.api.getSession({
    headers: await headers(),
  })
}

export const requireSession = async () => {
  const session = await getSession()

  if (!session?.user) {
    redirect("/entrar")
  }

  return session
}

export const listUserMemberships = async (userId: string) => {
  return db
    .select({
      membershipId: memberships.id,
      organizationId: organizations.id,
      organizationName: organizations.name,
      organizationSlug: organizations.slug,
      roleId: roles.id,
      roleKey: roles.key,
      roleName: roles.name,
      isActive: memberships.isActive,
    })
    .from(memberships)
    .innerJoin(organizations, eq(memberships.organizationId, organizations.id))
    .innerJoin(roles, eq(memberships.roleId, roles.id))
    .where(
      and(
        eq(memberships.userId, userId),
        eq(memberships.isActive, true),
        isNull(organizations.deletedAt),
      ),
    )
    .orderBy(asc(organizations.name))
}

export const getActiveMembership = async (
  userId: string,
  organizationId?: string,
) => {
  const userMemberships = await listUserMemberships(userId)

  if (organizationId) {
    return (
      userMemberships.find(
        (membership) => membership.organizationId === organizationId,
      ) ?? null
    )
  }

  return userMemberships[0] ?? null
}

export const getMembershipBySlug = async (
  userId: string,
  organizationSlug: string,
) => {
  const userMemberships = await listUserMemberships(userId)
  return (
    userMemberships.find(
      (membership) => membership.organizationSlug === organizationSlug,
    ) ?? null
  )
}

export const requireOrganizationContextBySlug = async (
  organizationSlug: string,
) => {
  const session = await requireSession()
  const membership = await getMembershipBySlug(
    session.user.id,
    organizationSlug,
  )

  if (!membership) {
    notFound()
  }

  return {
    session,
    membership: {
      ...membership,
      roleKey: membership.roleKey as RoleKey,
    },
  }
}

export const getUserPermissionKeys = async (
  userId: string,
  organizationId: string,
) => {
  const rows = await db
    .select({ key: permissions.key })
    .from(memberships)
    .innerJoin(rolePermissions, eq(rolePermissions.roleId, memberships.roleId))
    .innerJoin(permissions, eq(permissions.id, rolePermissions.permissionId))
    .where(
      and(
        eq(memberships.userId, userId),
        eq(memberships.organizationId, organizationId),
        eq(memberships.isActive, true),
      ),
    )

  return new Set(rows.map((row) => row.key))
}

export const hasPermission = async (
  userId: string,
  organizationId: string,
  permission: PermissionKey,
) => {
  const permissionKeys = await getUserPermissionKeys(userId, organizationId)
  return permissionKeys.has(permission)
}

export const requireOrganizationContext = async () => {
  const session = await requireSession()
  const organization = await getDefaultOrganization()

  if (!organization) {
    notFound()
  }

  const membership = await getActiveMembership(session.user.id, organization.id)

  if (!membership) {
    redirect("/agendamentos")
  }

  return {
    session,
    organization,
    membership: {
      ...membership,
      roleKey: membership.roleKey as RoleKey,
    },
  }
}

export const requirePermission = async (permission: PermissionKey) => {
  const context = await requireOrganizationContext()
  const allowed = await hasPermission(
    context.session.user.id,
    context.membership.organizationId,
    permission,
  )

  if (!allowed) {
    redirect(`/painel`)
  }

  return context
}

export const assertPermission = async (
  userId: string,
  organizationId: string,
  permission: PermissionKey,
) => {
  const allowed = await hasPermission(userId, organizationId, permission)

  if (!allowed) {
    throw new Error(`Permissão ausente: ${permission}`)
  }
}

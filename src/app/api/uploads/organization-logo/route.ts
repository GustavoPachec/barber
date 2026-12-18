import { randomUUID } from "crypto"
import { mkdir, writeFile } from "fs/promises"
import path from "path"
import { NextResponse } from "next/server"
import sharp from "sharp"
import { getMembershipBySlug, hasPermission, requireSession } from "@/src/lib/auth/session"

export const runtime = "nodejs"

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"])

const jsonError = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status })

export async function POST(request: Request) {
  const session = await requireSession().catch(() => null)
  if (!session?.user) return jsonError("unauthorized", 401)

  const formData = await request.formData()
  const file = formData.get("file")
  const scope = String(formData.get("scope") ?? "")
  const slug = String(formData.get("slug") ?? "").trim()

  if (!(file instanceof File)) return jsonError("file_required", 400)
  if (!ALLOWED.has(file.type)) return jsonError("invalid_type", 400)
  if (file.size <= 0 || file.size > MAX_BYTES) return jsonError("invalid_size", 400)

  if (scope === "organization") {
    if (!slug) return jsonError("slug_required", 400)
    const membership = await getMembershipBySlug(session.user.id, slug)
    if (!membership) return jsonError("forbidden", 403)
    const allowed = await hasPermission(session.user.id, membership.organizationId, "settings:write")
    if (!allowed) return jsonError("forbidden", 403)
  } else if (scope !== "create") {
    return jsonError("invalid_scope", 400)
  }

  const bytes = Buffer.from(await file.arrayBuffer())

  let output: Buffer
  try {
    output = await sharp(bytes)
      .rotate()
      .resize(512, 512, { fit: "cover", position: "centre" })
      .jpeg({ quality: 86, mozjpeg: true })
      .toBuffer()
  } catch {
    return jsonError("invalid_image", 400)
  }

  const dir = path.join(process.cwd(), "public", "uploads", "organizations")
  await mkdir(dir, { recursive: true })

  const filename = `${Date.now()}-${randomUUID()}.jpg`
  await writeFile(path.join(dir, filename), output)

  const url = `/uploads/organizations/${filename}`
  return NextResponse.json({ url })
}

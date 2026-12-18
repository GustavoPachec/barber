"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ImagePlusIcon, Loader2Icon, Trash2Icon, UploadIcon, ZoomInIcon } from "lucide-react"
import { Button } from "@/src/app/_components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/src/app/_components/ui/dialog"
import { cn } from "@/src/app/_lib/utils"

interface LogoUploaderProps {
  name: string
  defaultUrl?: string | null
  scope: "create" | "organization"
  slug?: string
  label?: string
}

const MAX_BYTES = 5 * 1024 * 1024
const ACCEPT = "image/jpeg,image/png,image/webp"
const OUTPUT = 512

type CropState = { x: number; y: number; zoom: number }

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

export const LogoUploader = ({
  name,
  defaultUrl,
  scope,
  slug,
  label = "Foto / logo",
}: LogoUploaderProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [url, setUrl] = useState(defaultUrl ?? "")
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)

  const [editorOpen, setEditorOpen] = useState(false)
  const [src, setSrc] = useState<string | null>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [crop, setCrop] = useState<CropState>({ x: 0, y: 0, zoom: 1 })
  const [drag, setDrag] = useState<{ sx: number; sy: number; ox: number; oy: number } | null>(null)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    return () => {
      if (src) URL.revokeObjectURL(src)
    }
  }, [src])

  const openFile = (file: File) => {
    setError(null)
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Use JPG, PNG ou WebP.")
      return
    }
    if (file.size > MAX_BYTES) {
      setError("Imagem deve ter até 5MB.")
      return
    }
    const next = URL.createObjectURL(file)
    if (src) URL.revokeObjectURL(src)
    setSrc(next)
    setCrop({ x: 0, y: 0, zoom: 1 })
    const image = new Image()
    image.onload = () => {
      setImg(image)
      setEditorOpen(true)
    }
    image.onerror = () => setError("Não foi possível ler a imagem.")
    image.src = next
  }

  const onInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (file) openFile(file)
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) openFile(file)
  }

  const baseScale = useCallback(() => {
    if (!img) return 1
    return OUTPUT / Math.min(img.width, img.height)
  }, [img])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !img) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const size = OUTPUT
    canvas.width = size
    canvas.height = size
    ctx.clearRect(0, 0, size, size)
    ctx.fillStyle = "#0b0b0f"
    ctx.fillRect(0, 0, size, size)
    const scale = baseScale() * crop.zoom
    const drawW = img.width * scale
    const drawH = img.height * scale
    const dx = (size - drawW) / 2 + crop.x
    const dy = (size - drawH) / 2 + crop.y
    ctx.drawImage(img, dx, dy, drawW, drawH)
  }, [img, crop, baseScale])

  useEffect(() => {
    if (editorOpen) draw()
  }, [editorOpen, draw])

  const clampCrop = useCallback(
    (next: CropState) => {
      if (!img) return next
      const scale = baseScale() * next.zoom
      const drawW = img.width * scale
      const drawH = img.height * scale
      const maxX = Math.max(0, (drawW - OUTPUT) / 2)
      const maxY = Math.max(0, (drawH - OUTPUT) / 2)
      return {
        zoom: next.zoom,
        x: clamp(next.x, -maxX, maxX),
        y: clamp(next.y, -maxY, maxY),
      }
    },
    [img, baseScale],
  )

  const onPointerDown = (e: React.PointerEvent) => {
    if (!img) return
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    setDrag({ sx: e.clientX, sy: e.clientY, ox: crop.x, oy: crop.y })
  }
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return
    const rect = frameRef.current?.getBoundingClientRect()
    const ratio = rect ? OUTPUT / rect.width : 1
    const next = clampCrop({
      ...crop,
      x: drag.ox + (e.clientX - drag.sx) * ratio,
      y: drag.oy + (e.clientY - drag.sy) * ratio,
    })
    setCrop(next)
  }
  const onPointerUp = (e: React.PointerEvent) => {
    if (drag) (e.target as HTMLElement).releasePointerCapture(e.pointerId)
    setDrag(null)
  }

  const setZoom = (zoom: number) => setCrop((c) => clampCrop({ ...c, zoom }))

  const save = async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    setBusy(true)
    setError(null)
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9),
      )
      if (!blob) throw new Error("blob")
      const fd = new FormData()
      fd.append("file", blob, "logo.jpg")
      fd.append("scope", scope)
      if (slug) fd.append("slug", slug)
      const res = await fetch("/api/uploads/organization-logo", {
        method: "POST",
        body: fd,
      })
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
      if (!res.ok || !data.url) {
        const map: Record<string, string> = {
          unauthorized: "Faça login novamente.",
          forbidden: "Sem permissão para enviar imagem.",
          invalid_type: "Use JPG, PNG ou WebP.",
          invalid_size: "Imagem deve ter até 5MB.",
          invalid_image: "Imagem inválida.",
        }
        throw new Error(map[data.error ?? ""] ?? "Falha ao enviar imagem.")
      }
      setUrl(data.url)
      setEditorOpen(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao enviar imagem.")
    } finally {
      setBusy(false)
    }
  }

  const remove = () => {
    setUrl("")
    setError(null)
  }

  return (
    <div className="space-y-2">
      <input type="hidden" name={name} value={url} />
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={onInput}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          "flex flex-col gap-4 rounded-xl border border-dashed p-4 transition-colors sm:flex-row sm:items-center",
          dragging ? "border-primary bg-primary/5" : "border-border/70 bg-card/30",
        )}
      >
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted/40">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt={label} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-muted-foreground">
              <ImagePlusIcon className="h-6 w-6" />
              <span className="text-[10px]">Sem foto</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <p className="text-sm font-medium">{label}</p>
            <p className="text-xs text-muted-foreground">
              Arraste uma imagem aqui ou clique para enviar. JPG, PNG ou WebP, até 5MB.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" size="sm" className="gap-2" onClick={() => inputRef.current?.click()}>
              <UploadIcon className="h-4 w-4" />
              {url ? "Trocar foto" : "Enviar foto"}
            </Button>
            {url ? (
              <Button type="button" variant="ghost" size="sm" className="gap-2 text-muted-foreground" onClick={remove}>
                <Trash2Icon className="h-4 w-4" />
                Remover
              </Button>
            ) : null}
          </div>
          {error && !editorOpen ? <p className="text-xs text-destructive">{error}</p> : null}
        </div>
      </div>

      <Dialog open={editorOpen} onOpenChange={(o) => !busy && setEditorOpen(o)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Ajustar foto</DialogTitle>
            <DialogDescription>Arraste para posicionar e use o zoom. O recorte será quadrado.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div
              ref={frameRef}
              className="relative mx-auto aspect-square w-full max-w-[360px] touch-none overflow-hidden rounded-xl border border-border/60 bg-black/80"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerLeave={onPointerUp}
            >
              <canvas ref={canvasRef} className="h-full w-full" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><ZoomInIcon className="h-3.5 w-3.5" /> Zoom</span>
                <span>{Math.round(crop.zoom * 100)}%</span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={crop.zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>

            {error ? <p className="text-xs text-destructive">{error}</p> : null}
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="ghost" onClick={() => setEditorOpen(false)} disabled={busy}>
              Cancelar
            </Button>
            <Button type="button" onClick={save} disabled={busy} className="gap-2">
              {busy ? <Loader2Icon className="h-4 w-4 animate-spin" /> : null}
              Salvar foto
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default LogoUploader

"use client"

import { Loader2Icon } from "lucide-react"
import { useState } from "react"
import { Button } from "@/src/app/_components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/app/_components/ui/dialog"

interface ConfirmActionDialogProps {
  trigger: React.ReactNode
  title: string
  description: string
  confirmLabel: string
  confirmVariant?: "default" | "destructive"
  formAction: (formData: FormData) => void | Promise<void>
  fields?: Record<string, string>
}

const ConfirmActionDialog = ({
  trigger,
  title,
  description,
  confirmLabel,
  confirmVariant = "destructive",
  formAction,
  fields,
}: ConfirmActionDialogProps) => {
  const [open, setOpen] = useState(false)
  const [isPending, setIsPending] = useState(false)

  return (
    <Dialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <form
            action={async (formData) => {
              setIsPending(true)
              try {
                await formAction(formData)
              } finally {
                setIsPending(false)
                setOpen(false)
              }
            }}
          >
            {fields &&
              Object.entries(fields).map(([name, value]) => (
                <input key={name} type="hidden" name={name} value={value} />
              ))}
            <Button type="submit" variant={confirmVariant} disabled={isPending}>
              {isPending && <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />}
              {confirmLabel}
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default ConfirmActionDialog

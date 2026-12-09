"use client"

import { CheckIcon, CopyIcon, ExternalLinkIcon, Share2Icon } from "lucide-react"
import { useState } from "react"
import { Button } from "@/src/app/_components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/app/_components/ui/card"

interface PublicBookingLinkProps {
  url: string
  organizationName: string
}

const PublicBookingLink = ({
  url,
  organizationName,
}: PublicBookingLinkProps) => {
  const [copied, setCopied] = useState(false)
  const shareUrl = `https://wa.me/?text=${encodeURIComponent(
    `Agende seu horário na ${organizationName}: ${url}`,
  )}`

  const copyLink = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardHeader>
        <CardTitle className="text-lg">Link de agendamento</CardTitle>
        <CardDescription>
          Envie este link para seus clientes agendarem sozinhos, sem criar
          conta.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <code className="block truncate rounded-md border border-border/60 bg-background px-3 py-2 text-sm">
          {url}
        </code>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="button" onClick={copyLink} className="gap-2">
            {copied ? (
              <CheckIcon className="h-4 w-4" />
            ) : (
              <CopyIcon className="h-4 w-4" />
            )}
            {copied ? "Copiado" : "Copiar link"}
          </Button>
          <Button variant="outline" asChild className="gap-2">
            <a href={shareUrl} target="_blank" rel="noreferrer">
              <Share2Icon className="h-4 w-4" />
              Enviar no WhatsApp
            </a>
          </Button>
          <Button variant="outline" asChild className="gap-2">
            <a href={url} target="_blank" rel="noreferrer">
              <ExternalLinkIcon className="h-4 w-4" />
              Abrir página
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

export default PublicBookingLink

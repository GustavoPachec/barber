"use client"

import { format } from "date-fns"
import { ptBR } from "date-fns/locale"
import { CheckCircle2Icon, Loader2Icon } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { Button } from "@/src/app/_components/ui/button"
import { Card, CardContent } from "@/src/app/_components/ui/card"
import {
  createPublicBookingAction,
  getPublicAvailableSlotsAction,
} from "@/src/modules/appointments/public-actions"

interface PublicBookingFlowProps {
  organizationSlug: string
  services: {
    id: string
    name: string
    description: string | null
    price: string
    durationMinutes: number
  }[]
  professionals: {
    id: string
    name: string
    bio: string | null
  }[]
  professionalServiceIds: Record<string, string[]>
  isAuthenticated: boolean
  clientName?: string | null
  clientPhone?: string | null
  whatsappUrl?: string | null
}

interface BookingSuccess {
  appointmentId: string
  startsAt: string
  total: string
  professionalName: string
}

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
})

const inputClassName =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"

const PublicBookingFlow = ({
  organizationSlug,
  services,
  professionals,
  professionalServiceIds,
  isAuthenticated,
  clientName,
  clientPhone,
  whatsappUrl,
}: PublicBookingFlowProps) => {
  const [serviceIds, setServiceIds] = useState<string[]>(() =>
    services.length === 1 ? [services[0].id] : [],
  )
  const [professionalId, setProfessionalId] = useState(() => {
    if (services.length !== 1) {
      return ""
    }

    const eligible = professionals.filter((professional) =>
      professionalServiceIds[professional.id]?.includes(services[0].id),
    )

    return eligible.length === 1 ? eligible[0].id : ""
  })
  const [clientNameValue, setClientNameValue] = useState(clientName ?? "")
  const [clientPhoneValue, setClientPhoneValue] = useState(clientPhone ?? "")
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"))
  const [time, setTime] = useState("")
  const [slots, setSlots] = useState<string[]>([])
  const [isLoadingSlots, setIsLoadingSlots] = useState(false)
  const [slotError, setSlotError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<BookingSuccess | null>(null)

  const serviceKey = useMemo(() => serviceIds.join(","), [serviceIds])
  const eligibleProfessionals = useMemo(
    () =>
      professionals.filter((professional) =>
        serviceIds.every((serviceId) =>
          professionalServiceIds[professional.id]?.includes(serviceId),
        ),
      ),
    [professionals, professionalServiceIds, serviceIds],
  )

  useEffect(() => {
    if (
      !professionalId &&
      serviceIds.length > 0 &&
      eligibleProfessionals.length === 1
    ) {
      setProfessionalId(eligibleProfessionals[0].id)
      return
    }

    if (
      professionalId &&
      !eligibleProfessionals.some(
        (professional) => professional.id === professionalId,
      )
    ) {
      setProfessionalId("")
    }
  }, [eligibleProfessionals, professionalId, serviceIds.length])

  useEffect(() => {
    if (!professionalId || serviceIds.length === 0 || !date) {
      setSlots([])
      setTime("")
      setSlotError(null)
      return
    }

    let cancelled = false
    setIsLoadingSlots(true)
    setSlotError(null)

    getPublicAvailableSlotsAction({
      organizationSlug,
      professionalId,
      serviceIds,
      date,
    })
      .then((result) => {
        if (cancelled) return

        if ("error" in result && result.error) {
          setSlots([])
          setSlotError(result.error)
          setTime("")
          return
        }

        const availableSlots = result.slots as string[]
        setSlots(availableSlots)
        setTime((current) => (availableSlots.includes(current) ? current : ""))
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingSlots(false)
        }
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organizationSlug, professionalId, serviceKey, date])

  const toggleService = (serviceId: string) => {
    setServiceIds((current) =>
      current.includes(serviceId)
        ? current.filter((id) => id !== serviceId)
        : [...current, serviceId],
    )
  }

  const selectedServices = services.filter((service) =>
    serviceIds.includes(service.id),
  )
  const estimatedTotal = selectedServices.reduce(
    (total, service) => total + Number(service.price),
    0,
  )
  const estimatedDuration = selectedServices.reduce(
    (total, service) => total + service.durationMinutes,
    0,
  )

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)

    if (!clientNameValue.trim()) {
      setError("Informe seu nome.")
      return
    }

    if (clientPhoneValue.replace(/\D/g, "").length < 10) {
      setError("Informe um WhatsApp válido com DDD.")
      return
    }

    setIsSubmitting(true)

    const result = await createPublicBookingAction({
      organizationSlug,
      professionalId,
      serviceIds,
      date,
      time,
      clientName: clientNameValue.trim(),
      clientPhone: clientPhoneValue,
    })

    setIsSubmitting(false)

    if ("error" in result) {
      setError(result.error ?? "Não foi possível criar o agendamento.")
      return
    }

    setSuccess({
      appointmentId: result.appointmentId,
      startsAt: result.startsAt,
      total: result.total,
      professionalName: result.professionalName,
    })
  }

  if (success) {
    return (
      <Card className="border-primary/30 bg-primary/5">
        <CardContent className="space-y-4 p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CheckCircle2Icon className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Agendamento solicitado!</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              A barbearia vai confirmar seu horário pelo WhatsApp.
            </p>
          </div>

          <div className="mx-auto max-w-sm space-y-2 rounded-lg border border-border/60 bg-background p-4 text-left text-sm">
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Data</span>
              <span className="font-medium">
                {format(new Date(success.startsAt), "dd/MM/yyyy 'às' HH:mm", {
                  locale: ptBR,
                })}
              </span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Profissional</span>
              <span className="font-medium">{success.professionalName}</span>
            </div>
            <div className="flex justify-between gap-3">
              <span className="text-muted-foreground">Total</span>
              <span className="font-medium">
                {currencyFormatter.format(Number(success.total))}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            {isAuthenticated && (
              <Button asChild>
                <Link href={`/barbearia/${organizationSlug}/agendamentos`}>Meus agendamentos</Link>
              </Button>
            )}
            {!isAuthenticated && whatsappUrl && (
              <Button asChild>
                <a href={whatsappUrl} target="_blank" rel="noreferrer">
                  Falar no WhatsApp
                </a>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSuccess(null)
                setServiceIds([])
                setProfessionalId("")
                setTime("")
                setSlots([])
              }}
            >
              Fazer outro agendamento
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">1. Escolha os serviços</h3>
        <div className="grid gap-2 sm:grid-cols-2">
          {services.map((service) => {
            const isSelected = serviceIds.includes(service.id)

            return (
              <label
                key={service.id}
                className={`flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-3 text-sm transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/10"
                    : "border-border/60 hover:bg-muted"
                }`}
              >
                <span className="flex items-start gap-2">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleService(service.id)}
                    className="mt-1 h-4 w-4 rounded border-input accent-primary"
                  />
                  <span>
                    <span className="block font-medium">{service.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {service.description ?? `${service.durationMinutes} min`}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-primary">
                  {currencyFormatter.format(Number(service.price))}
                </span>
              </label>
            )
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label
            htmlFor="public-professional"
            className="text-sm font-semibold"
          >
            2. Profissional
          </label>
          <select
            id="public-professional"
            value={professionalId}
            onChange={(event) => setProfessionalId(event.target.value)}
            className={inputClassName}
            disabled={serviceIds.length === 0}
            required
          >
            <option value="">
              {serviceIds.length === 0
                ? "Escolha os serviços primeiro"
                : "Selecione o profissional"}
            </option>
            {eligibleProfessionals.map((professional) => (
              <option key={professional.id} value={professional.id}>
                {professional.name}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="public-date" className="text-sm font-semibold">
            3. Data
          </label>
          <input
            id="public-date"
            type="date"
            value={date}
            min={format(new Date(), "yyyy-MM-dd")}
            onChange={(event) => setDate(event.target.value)}
            className={inputClassName}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-semibold">4. Horário</span>
        {isLoadingSlots ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2Icon className="h-4 w-4 animate-spin" />
            Consultando horários...
          </p>
        ) : slots.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setTime(slot)}
                className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                  time === slot
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-muted"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            {slotError ??
              (professionalId && serviceIds.length > 0
                ? "Nenhum horário disponível para esta combinação."
                : "Selecione profissional e serviços para ver horários.")}
          </p>
        )}
      </div>

      {selectedServices.length > 0 && (
        <div className="rounded-lg border border-border/60 bg-muted/30 p-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-muted-foreground">
              {selectedServices.length} serviço(s) · {estimatedDuration} min
            </span>
            <span className="font-bold text-primary">
              {currencyFormatter.format(estimatedTotal)}
            </span>
          </div>
        </div>
      )}

      <div className="space-y-3 border-t border-border/60 pt-4">
        <h3 className="text-sm font-semibold">5. Seus dados</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="public-client-name" className="text-sm font-medium">
              Seu nome
            </label>
            <input
              id="public-client-name"
              autoComplete="name"
              placeholder="Seu nome"
              value={clientNameValue}
              onChange={(event) => setClientNameValue(event.target.value)}
              className={inputClassName}
              maxLength={120}
              readOnly={isAuthenticated}
              required
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="public-client-phone"
              className="text-sm font-medium"
            >
              WhatsApp
            </label>
            <input
              id="public-client-phone"
              type="tel"
              autoComplete="tel"
              placeholder="(11) 99999-9999"
              value={clientPhoneValue}
              onChange={(event) => setClientPhoneValue(event.target.value)}
              className={inputClassName}
              maxLength={30}
              readOnly={isAuthenticated}
              required
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          {isAuthenticated
            ? `Agendando como ${clientName ?? "cliente"}.`
            : "Não precisa criar conta. A barbearia confirma pelo WhatsApp."}
        </p>
      </div>

      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button
        type="submit"
        className="w-full"
        disabled={
          isSubmitting ||
          !professionalId ||
          serviceIds.length === 0 ||
          !date ||
          !time
        }
      >
        {isSubmitting ? (
          <>
            <Loader2Icon className="mr-2 h-4 w-4 animate-spin" />
            Agendando...
          </>
        ) : (
          "Confirmar agendamento"
        )}
      </Button>

      <p className="text-center text-xs text-muted-foreground">
        O horário fica pendente até a confirmação da barbearia.
      </p>
    </form>
  )
}

export default PublicBookingFlow

"use client"

import { Loader2 } from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { Button } from "@/src/app/_components/ui/button"
import {
  createWalkInAppointmentAction,
  getAvailableSlotsForOrgAction,
} from "@/src/modules/appointments/actions"

interface WalkInFormProps {
  clients: { id: string; name: string; phoneE164: string }[]
  professionals: { id: string; name: string }[]
  services: {
    id: string
    name: string
    price: string
    durationMinutes: number
  }[]
  date: string
  initialError?: string
}

const inputClassName =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"

const errorMessages: Record<string, string> = {
  invalid: "Preencha todos os campos corretamente.",
  today: "Atendimento de balcão só pode ser criado para hoje.",
  client: "Informe um cliente existente ou nome e telefone válidos.",
  slot: "Horário indisponível. Escolha outro.",
  conflict: "Esse horário acabou de ser reservado. Escolha outro.",
  unknown: "Não foi possível criar o atendimento.",
}

const WalkInForm = ({
  clients,
  professionals,
  services,
  date,
  initialError,
}: WalkInFormProps) => {
  const [clientMode, setClientMode] = useState<"existing" | "new">("new")
  const [clientId, setClientId] = useState("")
  const [clientName, setClientName] = useState("")
  const [clientPhone, setClientPhone] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [professionalId, setProfessionalId] = useState("")
  const [serviceIds, setServiceIds] = useState<string[]>([])
  const [time, setTime] = useState("")
  const [slots, setSlots] = useState<string[]>([])
  const [isLoadingSlots, setIsLoadingSlots] = useState(false)
  const [slotError, setSlotError] = useState<string | null>(null)
  const [notes, setNotes] = useState("")

  const serviceKey = useMemo(() => serviceIds.join(","), [serviceIds])

  useEffect(() => {
    if (!professionalId || serviceIds.length === 0) {
      setSlots([])
      setTime("")
      setSlotError(null)
      return
    }

    let cancelled = false
    setIsLoadingSlots(true)
    setSlotError(null)

    getAvailableSlotsForOrgAction({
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
  }, [professionalId, serviceKey, date])

  const toggleService = (serviceId: string) => {
    setServiceIds((current) =>
      current.includes(serviceId)
        ? current.filter((id) => id !== serviceId)
        : [...current, serviceId],
    )
  }

  const formattedError = initialError
    ? (errorMessages[initialError] ?? "Não foi possível criar o atendimento.")
    : null
  const hasClient =
    clientMode === "existing"
      ? clientId.length > 0
      : clientName.trim().length > 0 && clientPhone.trim().length >= 10

  return (
    <form action={createWalkInAppointmentAction} className="space-y-6">
      {(formattedError || slotError) && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {formattedError ?? slotError}
        </p>
      )}

      <input type="hidden" name="date" value={date} />

      <div className="space-y-3">
        <span className="text-sm font-medium">Cliente</span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setClientMode("new")}
            className={`rounded-full border px-4 py-2 text-sm transition-colors ${
              clientMode === "new"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-muted"
            }`}
          >
            Novo cliente
          </button>
          <button
            type="button"
            onClick={() => setClientMode("existing")}
            className={`rounded-full border px-4 py-2 text-sm transition-colors ${
              clientMode === "existing"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-muted"
            }`}
          >
            Cliente existente
          </button>
        </div>

        {clientMode === "existing" ? (
          <select
            name="clientId"
            value={clientId}
            onChange={(event) => setClientId(event.target.value)}
            className={inputClassName}
            required
          >
            <option value="">Selecione o cliente</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name} · {client.phoneE164}
              </option>
            ))}
          </select>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              name="clientName"
              value={clientName}
              onChange={(event) => setClientName(event.target.value)}
              placeholder="Nome"
              className={inputClassName}
              required
              maxLength={120}
            />
            <input
              name="clientPhone"
              value={clientPhone}
              onChange={(event) => setClientPhone(event.target.value)}
              placeholder="WhatsApp"
              className={inputClassName}
              required
              maxLength={30}
            />
            <input
              name="clientEmail"
              type="email"
              value={clientEmail}
              onChange={(event) => setClientEmail(event.target.value)}
              placeholder="E-mail (opcional)"
              className={`${inputClassName} sm:col-span-2`}
            />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium">Serviços</span>
        <div className="grid gap-2 sm:grid-cols-2">
          {services.map((service) => {
            const isSelected = serviceIds.includes(service.id)

            return (
              <label
                key={service.id}
                className={`flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3 text-sm transition-colors ${
                  isSelected
                    ? "border-primary bg-primary/10"
                    : "border-border/60 hover:bg-muted"
                }`}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="serviceIds"
                    value={service.id}
                    checked={isSelected}
                    onChange={() => toggleService(service.id)}
                    className="h-4 w-4 rounded border-input"
                  />
                  <span>
                    <span className="block font-medium">{service.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {service.durationMinutes} min
                    </span>
                  </span>
                </span>
                <span className="text-xs font-semibold text-primary">
                  R$ {Number(service.price).toFixed(2)}
                </span>
              </label>
            )
          })}
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium">Profissional</span>
        <select
          name="professionalId"
          value={professionalId}
          onChange={(event) => setProfessionalId(event.target.value)}
          className={inputClassName}
          required
        >
          <option value="">Selecione o profissional</option>
          {professionals.map((professional) => (
            <option key={professional.id} value={professional.id}>
              {professional.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium">Horário de hoje</span>
        <input type="hidden" name="time" value={time} />
        {isLoadingSlots ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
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
            {professionalId && serviceIds.length > 0
              ? "Nenhum horário disponível hoje."
              : "Selecione profissional e serviços para ver horários."}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="walkin-notes" className="text-sm font-medium">
          Observações
        </label>
        <textarea
          id="walkin-notes"
          name="notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Opcional"
          className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          maxLength={500}
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={
          !hasClient || !professionalId || serviceIds.length === 0 || !time
        }
      >
        Adicionar à agenda de hoje
      </Button>
    </form>
  )
}

export default WalkInForm

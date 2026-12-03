import type { clients } from "@/src/lib/db/schema"
import { saveClient } from "@/src/modules/clients/actions"

interface ClientFormProps {
  client?: typeof clients.$inferSelect
}

const inputClassName =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"

const toDateInput = (date: Date | null) =>
  date ? date.toISOString().slice(0, 10) : ""

const ClientForm = ({ client }: ClientFormProps) => {
  return (
    <form action={saveClient} className="space-y-5">
      {client && <input type="hidden" name="id" value={client.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="name" className="text-sm font-medium">
            Nome
          </label>
          <input
            id="name"
            name="name"
            defaultValue={client?.name ?? ""}
            placeholder="Nome do cliente"
            className={inputClassName}
            required
            maxLength={120}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="phone" className="text-sm font-medium">
            Telefone
          </label>
          <input
            id="phone"
            name="phone"
            defaultValue={client?.phoneE164 ?? ""}
            placeholder="5511999999999"
            className={inputClassName}
            required
            maxLength={30}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium">
            E-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            defaultValue={client?.email ?? ""}
            placeholder="cliente@email.com"
            className={inputClassName}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="birthDate" className="text-sm font-medium">
            Aniversário
          </label>
          <input
            id="birthDate"
            name="birthDate"
            type="date"
            defaultValue={toDateInput(client?.birthDate ?? null)}
            className={inputClassName}
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="notes" className="text-sm font-medium">
            Observações
          </label>
          <textarea
            id="notes"
            name="notes"
            defaultValue={client?.notes ?? ""}
            placeholder="Preferências e observações"
            className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            maxLength={1000}
          />
        </div>
      </div>

      <button
        type="submit"
        className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        {client ? "Salvar alterações" : "Criar cliente"}
      </button>
    </form>
  )
}

export default ClientForm

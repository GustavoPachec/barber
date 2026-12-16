import type { clients } from "@/src/lib/db/schema"
import { Button } from "@/src/app/_components/ui/button"
import { Input } from "@/src/app/_components/ui/input"
import { Label } from "@/src/app/_components/ui/label"
import { Textarea } from "@/src/app/_components/ui/textarea"
import { saveClient } from "@/src/modules/clients/actions"

interface ClientFormProps {
  client?: typeof clients.$inferSelect
}

const toDateInput = (date: Date | null) =>
  date ? date.toISOString().slice(0, 10) : ""

const ClientForm = ({ client }: ClientFormProps) => {
  return (
    <form action={saveClient} className="space-y-5">
      {client && <input type="hidden" name="id" value={client.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="name">Nome</Label>
          <Input
            id="name"
            name="name"
            defaultValue={client?.name ?? ""}
            placeholder="Nome do cliente"
            required
            maxLength={120}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Telefone</Label>
          <Input
            id="phone"
            name="phone"
            defaultValue={client?.phoneE164 ?? ""}
            placeholder="5511999999999"
            required
            maxLength={30}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={client?.email ?? ""}
            placeholder="cliente@email.com"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="birthDate">Aniversário</Label>
          <Input
            id="birthDate"
            name="birthDate"
            type="date"
            defaultValue={toDateInput(client?.birthDate ?? null)}
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="notes">Observações</Label>
          <Textarea
            id="notes"
            name="notes"
            defaultValue={client?.notes ?? ""}
            placeholder="Preferências e observações"
            maxLength={1000}
          />
        </div>
      </div>

      <Button type="submit">
        {client ? "Salvar alterações" : "Cadastrar cliente"}
      </Button>
    </form>
  )
}

export default ClientForm

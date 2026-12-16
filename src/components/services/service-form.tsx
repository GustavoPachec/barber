import { Button } from "@/src/app/_components/ui/button"
import { Input } from "@/src/app/_components/ui/input"
import { Label } from "@/src/app/_components/ui/label"
import type { services } from "@/src/lib/db/schema"
import { saveService } from "@/src/modules/services/actions"

interface ServiceFormProps {
  service?: typeof services.$inferSelect
}

const ServiceForm = ({ service }: ServiceFormProps) => {
  return (
    <form action={saveService} className="space-y-5">
      {service && <input type="hidden" name="id" value={service.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="name">Nome</Label>
          <Input
            id="name"
            name="name"
            defaultValue={service?.name ?? ""}
            placeholder="Corte masculino"
            required
            maxLength={120}
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="description">Descrição</Label>
          <Input
            id="description"
            name="description"
            defaultValue={service?.description ?? ""}
            placeholder="Detalhes do serviço"
            maxLength={500}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Categoria</Label>
          <Input
            id="category"
            name="category"
            defaultValue={service?.category ?? ""}
            placeholder="Cabelo"
            maxLength={80}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="price">Preço (R$)</Label>
          <Input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            defaultValue={service?.price ?? "0.00"}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="durationMinutes">Duração (min)</Label>
          <Input
            id="durationMinutes"
            name="durationMinutes"
            type="number"
            min="5"
            max="600"
            step="5"
            defaultValue={service?.durationMinutes ?? 30}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="imageUrl">Imagem (URL)</Label>
          <Input
            id="imageUrl"
            name="imageUrl"
            type="url"
            defaultValue={service?.imageUrl ?? ""}
            placeholder="https://..."
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={service?.isActive ?? true}
          className="h-4 w-4 rounded border-input accent-primary"
        />
        Serviço ativo
      </label>

      <Button type="submit">
        {service ? "Salvar alterações" : "Criar serviço"}
      </Button>
    </form>
  )
}

export default ServiceForm

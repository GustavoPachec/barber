import { saveService } from "@/src/modules/services/actions"
import type { services } from "@/src/lib/db/schema"

interface ServiceFormProps {
  service?: typeof services.$inferSelect
}

const ServiceForm = ({ service }: ServiceFormProps) => {
  return (
    <form action={saveService} className="space-y-5">
      {service && <input type="hidden" name="id" value={service.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="name" className="text-sm font-medium">
            Nome
          </label>
          <input
            id="name"
            name="name"
            defaultValue={service?.name ?? ""}
            placeholder="Corte masculino"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            required
            maxLength={120}
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="description" className="text-sm font-medium">
            Descrição
          </label>
          <input
            id="description"
            name="description"
            defaultValue={service?.description ?? ""}
            placeholder="Detalhes do serviço"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            maxLength={500}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="category" className="text-sm font-medium">
            Categoria
          </label>
          <input
            id="category"
            name="category"
            defaultValue={service?.category ?? ""}
            placeholder="Cabelo"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            maxLength={80}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="price" className="text-sm font-medium">
            Preço (R$)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            min="0"
            step="0.01"
            defaultValue={service?.price ?? "0.00"}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="durationMinutes" className="text-sm font-medium">
            Duração (min)
          </label>
          <input
            id="durationMinutes"
            name="durationMinutes"
            type="number"
            min="5"
            max="600"
            step="5"
            defaultValue={service?.durationMinutes ?? 30}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            required
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="imageUrl" className="text-sm font-medium">
            Imagem (URL)
          </label>
          <input
            id="imageUrl"
            name="imageUrl"
            defaultValue={service?.imageUrl ?? ""}
            placeholder="https://..."
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={service?.isActive ?? true}
          className="h-4 w-4 rounded border-input"
        />
        Serviço ativo
      </label>

      <button
        type="submit"
        className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        {service ? "Salvar alterações" : "Criar serviço"}
      </button>
    </form>
  )
}

export default ServiceForm

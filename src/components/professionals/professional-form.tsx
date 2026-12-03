import type { professionals } from "@/src/lib/db/schema"
import { saveProfessional } from "@/src/modules/professionals/actions"

interface ProfessionalFormProps {
  professional?: typeof professionals.$inferSelect
}

const inputClassName =
  "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"

const ProfessionalForm = ({ professional }: ProfessionalFormProps) => {
  return (
    <form action={saveProfessional} className="space-y-5">
      {professional && (
        <input type="hidden" name="id" value={professional.id} />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="name" className="text-sm font-medium">
            Nome
          </label>
          <input
            id="name"
            name="name"
            defaultValue={professional?.name ?? ""}
            placeholder="Nome do profissional"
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
            defaultValue={professional?.phone ?? ""}
            placeholder="5511999999999"
            className={inputClassName}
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
            defaultValue={professional?.email ?? ""}
            placeholder="profissional@barbearia.com"
            className={inputClassName}
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="imageUrl" className="text-sm font-medium">
            Foto (URL)
          </label>
          <input
            id="imageUrl"
            name="imageUrl"
            defaultValue={professional?.imageUrl ?? ""}
            placeholder="https://..."
            className={inputClassName}
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="bio" className="text-sm font-medium">
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            defaultValue={professional?.bio ?? ""}
            placeholder="Especialidades e experiência"
            className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            maxLength={500}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={professional?.isActive ?? true}
          className="h-4 w-4 rounded border-input"
        />
        Profissional ativo
      </label>

      <button
        type="submit"
        className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        {professional ? "Salvar alterações" : "Criar profissional"}
      </button>
    </form>
  )
}

export default ProfessionalForm

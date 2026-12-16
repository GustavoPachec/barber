import type { professionals } from "@/src/lib/db/schema"
import { Button } from "@/src/app/_components/ui/button"
import { Input } from "@/src/app/_components/ui/input"
import { Label } from "@/src/app/_components/ui/label"
import { Textarea } from "@/src/app/_components/ui/textarea"
import { saveProfessional } from "@/src/modules/professionals/actions"

interface ProfessionalFormProps {
  professional?: typeof professionals.$inferSelect
}

const ProfessionalForm = ({ professional }: ProfessionalFormProps) => {
  return (
    <form action={saveProfessional} className="space-y-5">
      {professional && <input type="hidden" name="id" value={professional.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="name">Nome</Label>
          <Input
            id="name"
            name="name"
            defaultValue={professional?.name ?? ""}
            placeholder="Nome do profissional"
            required
            maxLength={120}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Telefone</Label>
          <Input
            id="phone"
            name="phone"
            defaultValue={professional?.phone ?? ""}
            placeholder="5511999999999"
            maxLength={30}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            name="email"
            type="email"
            defaultValue={professional?.email ?? ""}
            placeholder="profissional@email.com"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="imageUrl">URL da foto (opcional)</Label>
          <Input
            id="imageUrl"
            name="imageUrl"
            type="url"
            defaultValue={professional?.imageUrl ?? ""}
            placeholder="https://..."
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea
            id="bio"
            name="bio"
            defaultValue={professional?.bio ?? ""}
            placeholder="Especialidades e observações"
            maxLength={400}
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={professional?.isActive ?? true}
          className="h-4 w-4 rounded border-input accent-primary"
        />
        Profissional ativo
      </label>

      <Button type="submit">
        {professional ? "Salvar alterações" : "Cadastrar profissional"}
      </Button>
    </form>
  )
}

export default ProfessionalForm

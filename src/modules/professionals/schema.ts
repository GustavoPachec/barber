import { z } from "zod"

export const professionalFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Informe o nome").max(120),
  phone: z.string().trim().max(30).optional().default(""),
  email: z
    .union([z.string().trim().email("E-mail inválido"), z.literal("")])
    .optional()
    .default(""),
  imageUrl: z
    .union([z.string().trim().url("URL inválida"), z.literal("")])
    .optional()
    .default(""),
  bio: z.string().trim().max(500).optional().default(""),
  isActive: z.coerce.boolean().default(true),
})

export type ProfessionalFormInput = z.infer<typeof professionalFormSchema>

import { z } from "zod"

export const serviceFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Informe o nome").max(120),
  description: z.string().trim().max(500).optional().default(""),
  category: z.string().trim().max(80).optional().default(""),
  price: z.coerce.number().min(0).max(100000),
  durationMinutes: z.coerce.number().int().min(5).max(600),
  imageUrl: z
    .union([z.string().trim().url("URL inválida"), z.literal("")])
    .optional()
    .default(""),
  isActive: z.coerce.boolean().default(true),
})

export type ServiceFormInput = z.infer<typeof serviceFormSchema>

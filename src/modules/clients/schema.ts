import { z } from "zod"

export const clientFormSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Informe o nome").max(120),
  phone: z.string().trim().min(10, "Informe o telefone").max(30),
  email: z
    .union([z.string().trim().email("E-mail inválido"), z.literal("")])
    .optional()
    .default(""),
  birthDate: z
    .union([
      z
        .string()
        .trim()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
      z.literal(""),
    ])
    .optional()
    .default(""),
  notes: z.string().trim().max(1000).optional().default(""),
})

export type ClientFormInput = z.infer<typeof clientFormSchema>

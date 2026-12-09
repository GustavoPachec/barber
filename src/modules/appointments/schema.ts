import { z } from "zod"

export const availabilitySchema = z.object({
  organizationSlug: z.string().trim().min(1).optional(),
  professionalId: z.string().uuid("Selecione o profissional"),
  serviceIds: z
    .array(z.string().uuid())
    .min(1, "Selecione ao menos um serviço"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
})

export const walkInFormSchema = z.object({
  clientId: z.string().uuid().optional(),
  clientName: z.string().trim().max(120).optional().default(""),
  clientPhone: z.string().trim().max(30).optional().default(""),
  clientEmail: z
    .union([z.string().trim().email("E-mail inválido"), z.literal("")])
    .optional()
    .default(""),
  professionalId: z.string().uuid("Selecione o profissional"),
  serviceIds: z
    .array(z.string().uuid())
    .min(1, "Selecione ao menos um serviço"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido"),
  notes: z.string().trim().max(500).optional().default(""),
})

export const addServicesSchema = z.object({
  appointmentId: z.string().uuid(),
  serviceIds: z
    .array(z.string().uuid())
    .min(1, "Selecione ao menos um serviço"),
})

export const publicBookingSchema = z.object({
  organizationSlug: z.string().trim().min(1),
  professionalId: z.string().uuid("Selecione o profissional"),
  serviceIds: z
    .array(z.string().uuid())
    .min(1, "Selecione ao menos um serviço"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  time: z.string().regex(/^\d{2}:\d{2}$/, "Horário inválido"),
  clientName: z.string().trim().min(2, "Informe seu nome").max(120),
  clientPhone: z.string().trim().min(10, "Informe seu WhatsApp").max(30),
})

export const statusUpdateSchema = z.object({
  appointmentId: z.string().uuid(),
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "IN_PROGRESS",
    "COMPLETED",
    "CANCELLED",
    "NO_SHOW",
    "EXPIRED",
  ]),
  reason: z.string().trim().max(300).optional().default(""),
})

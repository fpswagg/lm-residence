import { z } from "zod"
import type { Lang } from "./i18n"

const M = {
  fr: {
    phone: "Numéro incomplet (8 chiffres au moins)",
    name: "Votre nom, s’il vous plaît",
    email: "Adresse e-mail invalide",
    message: "Quelques mots de plus (10 caractères au moins)",
    day: "Date invalide",
    room: "Choisissez un logement",
    order: "Le départ doit être après l’arrivée",
  },
  en: {
    phone: "Number too short (at least 8 digits)",
    name: "Your name, please",
    email: "Invalid email address",
    message: "A few more words (at least 10 characters)",
    day: "Invalid date",
    room: "Pick a room",
    order: "Departure must be after arrival",
  },
}

const phone = (lang: Lang) =>
  z.string().trim().max(30).refine((v) => v.replace(/\D/g, "").length >= 8, M[lang].phone)

export const contactSchema = (lang: Lang = "fr") =>
  z.object({
    nom: z.string().trim().min(2, M[lang].name).max(120),
    email: z.string().trim().email(M[lang].email).max(200),
    telephone: z.union([z.literal(""), phone(lang)]).optional(),
    message: z.string().trim().min(10, M[lang].message).max(4000),
    site: z.string().max(0).optional(),
  })
export type ContactInput = z.infer<ReturnType<typeof contactSchema>>

export const reservationSchema = (lang: Lang = "fr") => {
  const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, M[lang].day)
  return z
    .object({
      nom: z.string().trim().min(2, M[lang].name).max(120),
      email: z.string().trim().email(M[lang].email).max(200),
      telephone: phone(lang),
      logement: z.string().trim().min(1, M[lang].room).max(80),
      dateArrivee: day,
      dateDepart: day,
      nombrePersonnes: z.coerce.number().int().min(1).max(10),
      message: z.string().trim().max(2000).optional().default(""),
      site: z.string().max(0).optional(),
    })
    .refine((v) => v.dateDepart > v.dateArrivee, { message: M[lang].order, path: ["dateDepart"] })
}
export type ReservationInput = z.infer<ReturnType<typeof reservationSchema>>

/** zod errors → { field: first message }. */
export const fieldErrors = (e: z.ZodError) => {
  const out: Record<string, string> = {}
  for (const i of e.issues) {
    const k = String(i.path[0] ?? "form")
    out[k] ??= i.message
  }
  return out
}

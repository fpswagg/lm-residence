import type { Photo } from "./photos"
export { fcfa } from "./i18n"

/** Un logement tel que les pages l'affichent (lu dans SSS par lib/content.ts, dans la langue de la page). */
export interface Logement {
  id: string
  slug: string
  nom: string
  /** Le nom sans « Studio » / « Chambre ». */
  court: string
  type: "studio" | "chambre"
  description: string
  accroche: string
  capacite: number
  surface: string
  prix: number
  devise: string
  equipements: string[]
  highlights: string[]
  photos: Photo[]
}

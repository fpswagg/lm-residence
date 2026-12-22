import list from "@/data/photos.json"
import meta from "@/data/photos.meta.json"

export interface Photo {
  id: string
  src: string
  width: number
  height: number
  blur: string
  alt: string
  studio: string | null
  room: string
  note: number
  /** Point d'intérêt, en % pour object-position. */
  position: string
  caption?: string
}

/** Flou de chargement pour les photos venues de SSS (ton papier). */
const BLUR_REMOTE =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/PrLfwAJYAOr1nPrVgAAAABJRU5ErkJggg=="


const byId = new Map<string, Photo>()
const byFile = new Map<string, Photo>()
for (const p of list.photos) {
  const m = (meta as Record<string, { src: string; width: number; height: number; blur: string }>)[p.id]
  if (!m) continue
  byId.set(p.id, {
    id: p.id,
    ...m,
    alt: p.alt,
    studio: p.studio,
    room: p.room,
    note: p.note,
    position: `${Math.round(p.focal[0] * 100)}% ${Math.round(p.focal[1] * 100)}%`,
  })
  const dsc = p.file.match(/DSC_\d+/)?.[0]
  if (dsc && !byFile.has(dsc)) byFile.set(dsc, byId.get(p.id)!)
}

/**
 * Une photo venue de SSS. Si c'est une photo de la maison déjà préparée ici (même prise de vue DSC_xxxx),
 * on garde la version allégée locale (flou, recadrage); sinon l'adresse SSS telle quelle.
 */
export function photoFromUrl(
  url: string,
  o: { alt: string; studio?: string; room?: string; caption?: string; localAlt?: boolean | ((alt: string) => string | undefined) },
): Photo {
  const dsc = url.match(/DSC_\d+/)?.[0]
  const local = dsc ? byFile.get(dsc) : undefined
  // localAlt: keep the prepared description of the photo (a function: its translation, if known).
  const localAlt = typeof o.localAlt === "function" ? o.localAlt(local?.alt ?? "") : o.localAlt ? local?.alt : undefined
  if (local) return { ...local, alt: localAlt || o.alt, studio: o.studio ?? local.studio, room: o.room ?? local.room, caption: o.caption }
  return {
    id: url,
    src: url,
    width: 1600,
    height: 1200,
    blur: BLUR_REMOTE,
    alt: o.alt,
    studio: o.studio ?? null,
    room: o.room ?? "",
    note: 3,
    position: "50% 50%",
    caption: o.caption,
  }
}

export function photo(id: string): Photo {
  const p = byId.get(id)
  if (!p) throw new Error(`photo inconnue: ${id}`)
  return p
}

export const photos = [...byId.values()]
export const photosOf = (studio: string) => photos.filter((p) => p.studio === studio).sort((a, b) => b.note - a.note)

const ROOMS: Record<string, string> = {
  salon: "Salon",
  chambre: "Chambre",
  cuisine: "Cuisine",
  "salle-de-bain": "Salle de bain",
  "salle-a-manger": "Salle à manger",
  balcon: "Balcon",
  exterieur: "Extérieur",
  entree: "Entrée",
  "espaces-communs": "Espaces communs",
  details: "Détails",
}
const ROOMS_EN: Record<string, string> = {
  salon: "Living room",
  chambre: "Bedroom",
  cuisine: "Kitchen",
  "salle-de-bain": "Bathroom",
  "salle-a-manger": "Dining room",
  balcon: "Balcony",
  exterieur: "Outside",
  entree: "Entrance",
  "espaces-communs": "Shared spaces",
  details: "Details",
}
export const roomLabel = (room: string, lang: "fr" | "en" = "fr") => (lang === "en" ? ROOMS_EN[room] : ROOMS[room]) ?? room

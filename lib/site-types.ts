export type Logement = {
  id: string
  nom: string
  type: string
  description: string
  capacite: number | null
  surface: string
  prix: number
  devise: string
  disponibilite: boolean
  equipements: string[]
  images: string[]
  slug: string
  accroche: string
  /** English, typed in the dashboard (empty: the site's own translation). */
  en: { nom: string; description: string; accroche: string; equipements: string[] }
}

export type Service = {
  id: string
  nom: string
  description: string
  details: string
  devise: string
  periode: string
  prix: number
  en: { nom: string; description: string; details: string; periode: string }
}

export type GalleryImage = {
  id: number
  title: string
  description: string
  category: string
  url: string
  en: { title: string; description: string }
}

export type Texte = { titre: string; sousTitre: string; texte: string; en?: { titre: string; sousTitre: string; texte: string } }
export type Carte = { titre: string; description: string; en?: { titre: string; description: string } }
export type Regle = { titre: string; lignes: string[]; en?: { titre: string; lignes: string[] } }

export type Site = {
  contact: {
    phone: string
    email: string
    address: string
    facebook: string
    instagram: string
    twitter: string
    whatsapp: string
  }
  logements: Logement[]
  services: Service[]
  galerie: GalleryImage[]
  categories: { id: string; name: string }[]
  textes: Record<string, Texte>
  atouts: Carte[]
  valeurs: Carte[]
  histoire: string[]
  regles: Regle[]
  annulation: string[]
  inclus: string[]
  horaires: { jours: string; heures: string }[]
  /** English of the free texts (Textes du site: "EN - Notre histoire", "EN - Annulation", "EN - Compris"). */
  enListes: { histoire: string[]; annulation: string[]; inclus: string[] }
  seo: { titre: string; description: string; motsCles: string[] }
}

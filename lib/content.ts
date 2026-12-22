import "server-only"
import { cache } from "react"
import enMemory from "@/data/en.json"
import localRooms from "@/data/logements.json"
import { getSite } from "./sss"
import { photoFromUrl, photo as localPhoto, type Photo } from "./photos"
import { frSpaces, type Lang } from "./i18n"
import type { Logement } from "./logements"
import type { Site, Texte } from "./site-types"

/**
 * What the public pages show, in one language. Everything comes from SSS (lib/sss.ts);
 * English: what the team typed in the dashboard, else the site's own translation of the
 * French (data/en.json), else the French itself.
 */

const memory = enMemory as Record<string, string>
const norm = (s: string) => s.replace(/\s+/g, " ").replace(/[’]/g, "'").trim()
const memoryNorm = new Map(Object.entries(memory).map(([k, v]) => [norm(k), v]))

/** English of a French text: typed in SSS, else known translation, else the French. */
export function enOf(fr: string, typed?: string): string {
  if (typed?.trim()) return typed.trim()
  return memoryNorm.get(norm(fr)) ?? fr
}

/** A photo of the house (data/photos.json), described in the page's language. */
export function housePhoto(lang: Lang, id: string): Photo {
  const p = localPhoto(id)
  return lang === "en" ? { ...p, alt: memoryNorm.get(norm(p.alt)) ?? p.alt } : p
}

/** Description of a house photo in the page's language (undefined: no translation known). */
const photoAlt = (en: boolean) => (en ? (fr: string) => memoryNorm.get(norm(fr)) : true)

export type Service = { id: string; nom: string; description: string; details: string; prix: number; devise: string; periode: string; photo: Photo }
export type Policy = { id: string; title: string; meta: string; lines: string[] }
export type Contact = { phone: string; whatsapp: string; email: string; address: string; facebook: string; instagram: string; twitter: string }

export type Content = {
  lang: Lang
  contact: Contact
  logements: Logement[]
  services: Service[]
  galerie: Photo[]
  categories: string[]
  policies: Policy[]
  inclus: string[]
  horaires: { jours: string; heures: string }[]
  histoire: string[]
  valeurs: { titre: string; description: string }[]
  textes: Record<string, { titre: string; sousTitre: string; texte: string }>
  seo: { titre: string; description: string; motsCles: string[] }
  minPrice: number
}

const SERVICE_PHOTOS = ["table-jp", "penderie-marie", "facade-2", "applique"]

const DAYS_EN: Record<string, string> = {
  Lundi: "Monday", Mardi: "Tuesday", Mercredi: "Wednesday", Jeudi: "Thursday", Vendredi: "Friday", Samedi: "Saturday", Dimanche: "Sunday", Fermé: "Closed",
}

function texte(t: Texte, lang: Lang) {
  if (lang === "fr") return { titre: frSpaces(t.titre), sousTitre: frSpaces(t.sousTitre), texte: frSpaces(t.texte) }
  return { titre: enOf(t.titre, t.en?.titre), sousTitre: enOf(t.sousTitre, t.en?.sousTitre), texte: enOf(t.texte, t.en?.texte) }
}

/** Short tag shown next to a policy title ("14:00 · 11:00", "Acompte 30 %"…), read from its lines. */
function policyMeta(id: string, lines: string[], lang: Lang): string {
  const all = lines.join(" ")
  const hours = [...all.matchAll(/(\d{1,2})\s*h\s*(\d{2})?/gi)].map((m) => `${m[1]!.padStart(2, "0")}:${m[2] ?? "00"}`)
  const pct = all.match(/(\d{1,3})\s*%/)?.[1]
  const days = all.match(/(\d+)\s*(jours|days)/i)?.[1]
  if (id === "horaires" && hours.length >= 2) return `${hours[0]} · ${hours[1]}`
  if (id === "paiement" && pct) return lang === "en" ? `${pct}% deposit` : `Acompte ${pct} %`
  if (id === "regles" && hours.length) return lang === "en" ? `Quiet after ${hours[0]}` : `Calme après ${hours[0]}`
  if (id === "annulation" && days) return lang === "en" ? `Free up to ${days} days` : `Gratuite à J-${days}`
  if (id === "inclus") return lang === "en" ? `${lines.length} included` : `${lines.length} compris`
  return ""
}

const policyId = (title: string) =>
  /arriv|check/i.test(title) ? "horaires" : /paie|pay/i.test(title) ? "paiement" : /r[eè]gle|rule/i.test(title) ? "regles" : title.toLowerCase().replace(/\W+/g, "-")

const POLICY_TITLES: Record<string, [string, string]> = {
  horaires: ["Arrivée et départ", "Arrival and departure"],
  paiement: ["Paiement", "Payment"],
  regles: ["La vie de la maison", "House rules"],
  annulation: ["Annulation", "Cancellation"],
  inclus: ["Compris dans chaque séjour", "Included in every stay"],
}

function roomOf(l: Site["logements"][number], index: number, lang: Lang): Logement {
  const local = localRooms.find((r) => r.slug === l.slug)
  const en = lang === "en"
  const nom = en ? enOf(l.nom, l.en.nom) : l.nom
  const photos = l.images.filter((u) => !u.includes("placeholder")).map((u, i) => photoFromUrl(u, { alt: `${nom}, photo ${i + 1}`, studio: l.slug, localAlt: photoAlt(en) }))
  const accrocheFr = l.accroche || local?.accroche || ""
  const equipementsFr = l.equipements.map((e) => e.replace(/^Trés/, "Très"))
  const surface = l.surface.replace(/\s*m²/, " m²")
  // The surface is not a highlight: every card already shows it next to them.
  const highlightsFr = equipementsFr
    .filter((e) => /balcon|terras|baignoire|douche|bureau/i.test(e))
    .map((e) => e.replace(/^Salle de bain (avec|privée avec) /i, "").replace(/^./, (c) => c.toUpperCase()))
    .slice(0, 3)
  return {
    id: l.id || String(index + 1),
    slug: l.slug,
    nom,
    court: nom.replace(/^(Studio|Chambre|Room)\s+/i, ""),
    type: l.type.startsWith("chambre") || l.type.startsWith("room") ? "chambre" : "studio",
    description: en ? enOf(l.description, l.en.description) : l.description,
    accroche: en ? enOf(accrocheFr, l.en.accroche) : accrocheFr,
    capacite: l.capacite ?? 2,
    surface,
    prix: l.prix,
    devise: l.devise,
    equipements: en ? (l.en.equipements.length ? l.en.equipements : equipementsFr.map((e) => enOf(e))) : equipementsFr,
    highlights: en ? highlightsFr.map((h) => enOf(h)) : highlightsFr,
    photos: photos.length ? photos : (local?.photos ?? []).map(localPhoto),
  }
}

async function build(lang: Lang): Promise<Content> {
  const s = await getSite()
  const en = lang === "en"
  const tr = (fr: string, typed?: string) => (en ? enOf(fr, typed) : frSpaces(fr))
  const logements = s.logements.filter((l) => l.disponibilite).map((l, i) => roomOf(l, i, lang))
  const textes = Object.fromEntries(Object.entries(s.textes).map(([k, t]) => [k, texte(t, lang)]))

  const regles: Policy[] = s.regles.map((r) => {
    const id = policyId(r.titre)
    const lines = en ? (r.en?.lignes.length ? r.en.lignes : r.lignes.map((x) => enOf(x))) : r.lignes
    // The tag is read from the French lines (14h00, 22h00…), written in the page's language.
    return { id, title: POLICY_TITLES[id]?.[en ? 1 : 0] ?? tr(r.titre, r.en?.titre), meta: policyMeta(id, r.lignes, lang), lines }
  })
  const annulation = en ? (s.enListes.annulation.length ? s.enListes.annulation : s.annulation.map((x) => enOf(x))) : s.annulation
  const inclus = en ? (s.enListes.inclus.length ? s.enListes.inclus : s.inclus.map((x) => enOf(x))) : s.inclus
  const policies: Policy[] = [
    ...regles.filter((p) => p.id === "horaires"),
    { id: "annulation", title: POLICY_TITLES.annulation![en ? 1 : 0], meta: policyMeta("annulation", s.annulation, lang), lines: annulation },
    ...regles.filter((p) => p.id !== "horaires"),
    { id: "inclus", title: POLICY_TITLES.inclus![en ? 1 : 0], meta: policyMeta("inclus", inclus, lang), lines: inclus },
  ]

  const services: Service[] = s.services.map((x, i) => ({
    id: x.id,
    nom: tr(x.nom, x.en.nom),
    description: tr(x.description, x.en.description),
    details: tr(x.details, x.en.details),
    prix: x.prix,
    devise: x.devise,
    periode: tr(x.periode, x.en.periode),
    photo: housePhoto(lang, SERVICE_PHOTOS[i % SERVICE_PHOTOS.length]!),
  }))

  const categories: string[] = []
  const galerie: Photo[] = s.galerie.map((g) => {
    const cat = tr(s.categories.find((c) => c.id === g.category)?.name ?? g.category, "")
    if (cat && !categories.includes(cat)) categories.push(cat)
    const title = tr(g.title, g.en.title)
    return photoFromUrl(g.url, { alt: title || tr(g.description, g.en.description), room: cat, caption: title, localAlt: photoAlt(en) })
  })
  // The rooms' own photos join the wall, under their room.
  for (const l of logements) for (const p of l.photos) if (!galerie.some((g) => g.src === p.src)) galerie.push(p)

  return {
    lang,
    contact: {
      phone: s.contact.phone,
      whatsapp: s.contact.whatsapp || s.contact.phone,
      email: s.contact.email,
      address: tr(s.contact.address),
      facebook: s.contact.facebook,
      instagram: s.contact.instagram,
      twitter: s.contact.twitter,
    },
    logements,
    services,
    galerie,
    categories,
    policies,
    inclus,
    horaires: s.horaires.map((h) => ({ jours: en ? h.jours.replace(/\p{L}+/gu, (w) => DAYS_EN[w] ?? w) : h.jours, heures: en ? h.heures.replace("Fermé", "Closed") : h.heures })),
    histoire: en ? (s.enListes.histoire.length ? s.enListes.histoire : s.histoire.map((p) => enOf(p))) : s.histoire,
    valeurs: s.valeurs.map((v) => ({ titre: tr(v.titre, v.en?.titre), description: tr(v.description, v.en?.description) })),
    textes,
    seo: {
      titre: textes["Référencement"]?.titre || s.seo.titre,
      description: textes["Référencement"]?.texte || s.seo.description,
      motsCles: s.seo.motsCles,
    },
    minPrice: logements.length ? Math.min(...logements.map((l) => l.prix).filter((p) => p > 0)) : 0,
  }
}

/** One build per language and request. */
export const getContent = cache(build)

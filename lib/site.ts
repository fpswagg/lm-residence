import type { Lang } from "./i18n"

/** Ce qui ne change pas: le nom, l'adresse du site. Les coordonnées viennent de SSS (lib/content.ts). */
export const site = {
  name: "L.M. Résidence",
  longName: "Résidence Lucien Marie",
  city: "Yaoundé",
  country: "CM",
  url: (process.env.NEXT_PUBLIC_BASE_URL?.trim() || "https://lmresidence.com").replace(/\/$/, ""),
  addressHint: { fr: "face à la Chambre de Commerce", en: "opposite the Chamber of Commerce" },
}

export const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, "")}`
export const wa = (n: string, text?: string) =>
  `https://wa.me/${n.replace(/\D/g, "")}${text ? `?text=${encodeURIComponent(text)}` : ""}`

export const navOf = (lang: Lang) =>
  [
    { href: "/logements", label: lang === "en" ? "Rooms" : "Logements" },
    { href: "/services", label: "Services" },
    { href: "/galerie", label: lang === "en" ? "Gallery" : "Galerie" },
    { href: "/a-propos", label: lang === "en" ? "The house" : "La maison" },
    { href: "/contact", label: "Contact" },
  ] as const

/** Vidéo d'ambiance du premier écran (mp4/webm léger, ~20 s, sans son). null: la photo. */
export const heroVideo: { src: string } | null = null

/** Les prix sont affichés (ceux de SSS). */
export const showPrices = true

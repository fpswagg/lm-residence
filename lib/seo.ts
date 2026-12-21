import type { Metadata } from "next"
import { lp, type Lang } from "./i18n"
import { site } from "./site"

/** canonical + hreflang of a page (path written without language: "/logements"). */
export function alternates(lang: Lang, path: string): Metadata["alternates"] {
  return {
    canonical: lp(lang, path),
    languages: { fr: path, en: lp("en", path), "x-default": path },
  }
}

export const absolute = (src: string) => (src.startsWith("http") ? src : `${site.url}${src}`)

/** Same title and description in share previews (Facebook, WhatsApp…) as in Google. */
export function withOg(m: Metadata): Metadata {
  const t = m.title as Metadata["title"] & { absolute?: string }
  const title = typeof t === "string" ? `${t} — L.M. Résidence` : t?.absolute
  const en = String(m.alternates?.canonical ?? "").startsWith("/en")
  return {
    ...m,
    openGraph: {
      type: "website",
      siteName: "L.M. Résidence",
      locale: en ? "en_GB" : "fr_FR",
      alternateLocale: en ? "fr_FR" : "en_GB",
      url: typeof m.alternates?.canonical === "string" ? m.alternates.canonical : undefined,
      ...(title ? { title } : {}), ...(m.description ? { description: m.description } : {}),
    },
  }
}

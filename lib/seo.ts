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

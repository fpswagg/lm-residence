import type { MetadataRoute } from "next"
import { site } from "@/lib/site"
import { getContent } from "@/lib/content"
import { lp } from "@/lib/i18n"

type Freq = MetadataRoute.Sitemap[number]["changeFrequency"]

const pages: [string, Freq, number][] = [
  ["/", "weekly", 1],
  ["/logements", "weekly", 0.9],
  ["/reservation", "monthly", 0.9],
  ["/galerie", "weekly", 0.8],
  ["/services", "monthly", 0.8],
  ["/contact", "monthly", 0.7],
  ["/a-propos", "monthly", 0.6],
  ["/politiques", "yearly", 0.3],
]

export const revalidate = 3600

/** Every page in French and English, each pointing to its other language. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const { logements } = await getContent("fr")
  const all: [string, Freq, number][] = [...pages, ...logements.map((l): [string, Freq, number] => [`/logements/${l.slug}`, "monthly", 0.8])]
  const url = (lang: "fr" | "en", p: string) => `${site.url}${lp(lang, p) === "/" ? "" : lp(lang, p)}`
  return all.flatMap(([p, changeFrequency, priority]) =>
    (["fr", "en"] as const).map((lang) => ({
      url: url(lang, p),
      lastModified: now,
      changeFrequency,
      priority: lang === "fr" ? priority : Math.round(priority * 90) / 100,
      alternates: { languages: { fr: url("fr", p), en: url("en", p), "x-default": url("fr", p) } },
    })),
  )
}

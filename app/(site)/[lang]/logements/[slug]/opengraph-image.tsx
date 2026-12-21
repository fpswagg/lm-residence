import { ogImage, ogSize } from "@/lib/og"
import { getContent } from "@/lib/content"
import type { Lang } from "@/lib/i18n"

export const size = ogSize
export const contentType = "image/png"
export const alt = "LM Résidence"

export default async function Image({ params }: { params: Promise<{ lang: Lang; slug: string }> }) {
  const { lang, slug } = await params
  const r = (await getContent(lang)).logements.find((l) => l.slug === slug)
  if (!r) return ogImage("LM Résidence", "", "accueil.jpg")
  const photo = r.photos[0]?.src ?? ""
  const local = photo.match(/\/img\/([^/?]+\.jpg)/)?.[1]
  return ogImage(r.nom, r.accroche, local ?? (photo.startsWith("http") ? photo : "accueil.jpg"))
}

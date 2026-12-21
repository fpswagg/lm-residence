import { ogImage, ogSize } from "@/lib/og"
import type { Lang } from "@/lib/i18n"

export const size = ogSize
export const contentType = "image/png"
export const alt = "LM Résidence"

export default async function Image({ params }: { params: Promise<{ lang: Lang }> }) {
  const { lang } = await params
  return ogImage(lang === "en" ? "Book a stay" : "Réserver", lang === "en" ? "Furnished studios and rooms in Yaoundé" : "Studios et chambres meublés à Yaoundé", "chambre-marie.jpg")
}

import type { Metadata } from "next"
import { PageHead } from "@/components/kit/page-head"
import { GalleryWall, type GalleryFilter } from "@/components/kit/gallery-wall"
import { Button } from "@/components/kit/button"
import { getContent } from "@/lib/content"
import { pick, type Lang } from "@/lib/i18n"
import { alternates, withOg } from "@/lib/seo"

type P = { params: Promise<{ lang: Lang }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params
  const t = pick(lang)
  const c = await getContent(lang)
  const names = c.logements.map((l) => l.court).join(", ")
  return withOg({
    title: t("Galerie", "Gallery"),
    description: t(`La maison en images : ${names}, les espaces communs et les détails de L.M. Résidence.`, `The house in pictures: ${names}, the shared spaces and the details of L.M. Résidence.`),
    alternates: alternates(lang, "/galerie"),
  })
}

export default async function GaleriePage({ params }: P) {
  const { lang } = await params
  const c = await getContent(lang)
  const t = pick(lang)
  const logements = c.logements
  // Best photos first, house and rooms mixed.
  const wall = [...c.galerie].sort((a, b) => b.note - a.note || (a.studio ? 1 : 0) - (b.studio ? 1 : 0))
  const filters: GalleryFilter[] = [
    { id: "tout", label: t("Tout", "All") },
    ...c.categories.filter((cat) => wall.some((p) => !p.studio && p.room === cat)).map((cat) => ({ id: `c-${cat}`, label: cat, rooms: [cat] })),
    ...logements.map((l) => ({ id: l.slug, label: l.court, studio: l.slug })),
  ]
  return (
    <>
      <PageHead
        n="01"
        eyebrow={t("Galerie", "Gallery")}
        title={
          <>
            {t("La maison, ", "The house, ")}<em className="display-italic text-brass-deep">{t("pièce par pièce", "room by room")}</em>
          </>
        }
        intro={c.textes["Page Galerie"]?.texte || t("Le bois sculpté, la terre cuite, la lumière des lampes. Filtrez par logement, touchez une photo pour la voir en grand.", "Carved wood, terracotta, lamplight. Filter by room, tap a photo to see it full size.")}
        className="pb-10 md:pb-14"
      />
      <section data-theme="light" className="bg-paper pb-[clamp(5rem,10vw,9rem)]" aria-label="Photos">
        <GalleryWall photos={wall} filters={filters} studios={Object.fromEntries(logements.map((l) => [l.slug, l.court]))} />
        <div className="shell mt-16 flex justify-end">
          <Button href="/logements" variant="link">
            {t("Voir les logements", "See the rooms")}
          </Button>
        </div>
      </section>
    </>
  )
}

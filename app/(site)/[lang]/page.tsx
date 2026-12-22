import type { Metadata } from "next"
import { Hero } from "@/components/home/hero"
import { Manifesto } from "@/components/home/manifesto"
import { Marquee } from "@/components/home/marquee"
import { Rooms } from "@/components/home/rooms"
import { Journee } from "@/components/home/journee"
import { GaleriePreview } from "@/components/home/galerie-preview"
import { Adresse } from "@/components/home/adresse"
import { Defer } from "@/components/site/defer"
import { fcfa } from "@/lib/logements"
import { showPrices } from "@/lib/site"
import { getContent, housePhoto } from "@/lib/content"
import { pick, type Lang } from "@/lib/i18n"
import { alternates, withOg } from "@/lib/seo"

type P = { params: Promise<{ lang: Lang }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params
  const c = await getContent(lang)
  return withOg({ title: { absolute: c.seo.titre }, description: c.seo.description, alternates: alternates(lang, "/") })
}

export default async function Home({ params }: P) {
  const { lang } = await params
  const c = await getContent(lang)
  const t = pick(lang)
  const sv = (i: number, fr: string, en: string) => c.services[i]?.nom ?? t(fr, en)
  return (
    <>
      <Hero lang={lang} rooms={c.logements} photo={housePhoto(lang, "salle-a-manger-ac")} />
      <Manifesto
        lang={lang}
        doors={c.logements.length}
        pills={[housePhoto(lang, "escalier"), housePhoto(lang, "table-jp"), housePhoto(lang, "applique")]}
        stats={[
          { value: String(c.logements.length).padStart(2, "0"), label: t("logements", "rooms") },
          { value: "24/7", label: t("sécurité DAK", "DAK security") },
          { value: "1", label: t("chef sur place", "chef on site") },
          {
            value: showPrices && c.minPrice ? fcfa(c.minPrice).replace(/\s*FCFA$/, "") : "—",
            label: showPrices && c.minPrice ? t("FCFA / nuit, à partir de", "FCFA / night, from") : t("tarifs sur demande", "prices on request"),
          },
        ]}
      />
      <Marquee
        words={[
          t("Sécurité DAK 24/7", "DAK security 24/7"),
          sv(0, "Cuisinier sur place", "Chef on site"),
          sv(1, "Véhicule avec chauffeur", "Car with driver"),
          t("Climatisation", "Air conditioning"),
          "Wi-Fi",
          "Canal+",
          sv(2, "Blanchisserie", "Laundry"),
        ]}
      />
      <Defer>
        <Rooms lang={lang} rooms={c.logements} intro={c.textes["Page Logements"]?.texte} showPrices={showPrices} />
      </Defer>
      <Defer>
        <Journee
          lang={lang}
          moments={[
            { time: "07:00", title: t("Le petit-déjeuner", "Breakfast"), text: t("Le chef de la maison prépare le repas du matin, servi chez vous ou à la table commune.", "The house chef makes breakfast, served in your room or at the shared table."), photo: housePhoto(lang, "table-jp") },
            { time: "11:00", title: t("Le chauffeur", "The driver"), text: t("Un véhicule avec chauffeur pour vos rendez-vous, vos courses ou l’aéroport.", "A car with a driver for your meetings, your shopping or the airport."), photo: housePhoto(lang, "facade-2") },
            { time: "18:00", title: t("Le linge", "Laundry"), text: t("Blanchisserie et entretien: vous rentrez, la chambre est faite, le linge est plié.", "Laundry and housekeeping: you come back, the room is done, your clothes are folded."), photo: housePhoto(lang, "chambre-marie") },
            { time: "23:00", title: t("La veille", "Night watch"), text: t("Les agents de DAK Sécurité gardent la maison jour et nuit. Dormez tranquille.", "DAK Security guards watch the house day and night. Sleep well."), photo: housePhoto(lang, "applique") },
          ]}
        />
      </Defer>
      <Defer>
        <GaleriePreview lang={lang} photos={[housePhoto(lang, "escalier"), housePhoto(lang, "sculptures"), housePhoto(lang, "salon-jp"), housePhoto(lang, "comptoir"), housePhoto(lang, "palmier")]} />
      </Defer>
      <Defer>
        <Adresse lang={lang} address={c.contact.address} photo={housePhoto(lang, "facade")} />
      </Defer>
    </>
  )
}

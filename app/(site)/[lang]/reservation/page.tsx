import { getContent, housePhoto } from "@/lib/content"
import type { Metadata } from "next"
import { Suspense } from "react"
import { PageHead } from "@/components/kit/page-head"
import { ReservationFlow } from "@/components/forms/reservation-flow"

import { pick, type Lang } from "@/lib/i18n"
import { alternates, withOg } from "@/lib/seo"

type P = { params: Promise<{ lang: Lang }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params
  const t = pick(lang)
  return withOg({
    title: t("Réserver", "Book"),
    description: t("Demandez une réservation à L.M. Résidence, Yaoundé : choisissez vos dates et votre logement, nous confirmons sous 24 heures.", "Request a stay at L.M. Résidence, Yaoundé: pick your dates and your room, we confirm within 24 hours."),
    alternates: alternates(lang, "/reservation"),
  })
}

export default async function ReservationPage({ params }: P) {
  const { lang } = await params
  const t = pick(lang)
  const c = await getContent(lang)
  const meta = (id: string) => c.policies.find((x) => x.id === id)?.meta
  return (
    <>
      <PageHead
        n="01"
        eyebrow={t("Réservation", "Booking")}
        title={
          <>
            {t("Votre ", "Your ")}<em className="display-italic text-brass-deep">{t("séjour", "stay")}</em>{t(", en quatre temps", ", in four steps")}
          </>
        }
        intro={t("Des dates, un logement, vos coordonnées. Rien n’est payé maintenant : nous confirmons sous 24 heures.", "Dates, a room, your details. Nothing is charged now: we confirm within 24 hours.")}
        photo={housePhoto(lang, "chambre-jp")}
        className="pb-10 md:pb-14"
      />
      <section data-theme="light" className="bg-paper pb-[clamp(5rem,10vw,9rem)]" aria-label={t("Formulaire de réservation", "Booking form")}>
        <div className="shell">
          <div className="mx-auto max-w-5xl">
            <Suspense fallback={<div className="min-h-[40rem]" />}>
              <ReservationFlow logements={c.logements} paiement={meta("paiement")} annulation={meta("annulation")} />
            </Suspense>
          </div>
        </div>
      </section>
    </>
  )
}

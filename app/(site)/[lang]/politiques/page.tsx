import type { Metadata } from "next"
import { PageHead } from "@/components/kit/page-head"
import { Accordion } from "@/components/kit/accordion"
import { Button } from "@/components/kit/button"
import { getContent } from "@/lib/content"
import { pick, type Lang } from "@/lib/i18n"
import { alternates, withOg } from "@/lib/seo"

type P = { params: Promise<{ lang: Lang }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params
  const t = pick(lang)
  return withOg({
    title: t("Conditions de séjour", "Stay conditions"),
    description: t("Horaires d’arrivée et de départ, annulation, paiement et règles de la maison à L.M. Résidence, Yaoundé.", "Arrival and departure times, cancellation, payment and house rules at L.M. Résidence, Yaoundé."),
    alternates: alternates(lang, "/politiques"),
  })
}

export default async function PolitiquesPage({ params }: P) {
  const { lang } = await params
  const c = await getContent(lang)
  const t = pick(lang)
  const policies = c.policies
  return (
    <>
      <PageHead
        n="01"
        eyebrow={t("Conditions", "Conditions")}
        title={
          <>
            {t("Les règles ", "The ")}<em className="display-italic text-brass-deep">{t("simples", "simple")}</em>{t(" de la maison", " house rules")}
          </>
        }
        intro={t("Pour que tout le monde y soit bien. Une question sur un cas particulier ? Écrivez-nous, on trouve toujours un arrangement.", "So everyone feels good here. A question about your case? Write to us, we always find a way.")}
        className="pb-10 md:pb-14"
      />
      <section data-theme="light" className="bg-paper pb-[clamp(5rem,10vw,9rem)]" aria-label={t("Conditions de séjour", "Stay conditions")}>
        <div className="shell grid-12 gap-y-12">
          <nav aria-label={t("Sommaire", "Contents")} className="col-span-12 lg:col-span-3">
            <ol className="space-y-3 lg:sticky lg:top-32">
              {policies.map((p, i) => (
                <li key={p.id} className="label num text-ebony/55">
                  <span className="mr-3 text-brass-deep">{String(i + 1).padStart(2, "0")}</span>
                  {p.title}
                </li>
              ))}
            </ol>
          </nav>
          <Accordion
            className="col-span-12 lg:col-span-8 lg:col-start-5"
            numbered
            defaultOpen={0}
            items={policies.map((p) => ({
              title: p.title,
              meta: p.meta,
              content: (
                <ul className="space-y-2">
                  {p.lines.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              ),
            }))}
          />
        </div>
        <div className="shell mt-16 flex flex-wrap gap-3">
          <Button href="/reservation">{t("Demander une réservation", "Request a booking")}</Button>
          <Button href="/contact" variant="outline" icon="none">{t("Une question", "A question")}</Button>
        </div>
      </section>
    </>
  )
}

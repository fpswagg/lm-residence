import type { Metadata } from "next"
import { PageHead } from "@/components/kit/page-head"
import { Button, Eyebrow, Tag } from "@/components/kit/button"
import { Figure } from "@/components/motion/figure"
import { SplitReveal } from "@/components/motion/split-reveal"
import { wa } from "@/lib/site"
import { fcfa } from "@/lib/logements"
import { cn } from "@/lib/utils"
import { getContent } from "@/lib/content"
import { pick, type Lang } from "@/lib/i18n"
import { alternates, withOg } from "@/lib/seo"

type P = { params: Promise<{ lang: Lang }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params
  const t = pick(lang)
  return withOg({
    title: "Services",
    description: t(
      "Cuisinier sur place, blanchisserie, véhicule avec chauffeur et sécurité DAK 24 h/24 à L.M. Résidence, Yaoundé.",
      "Chef on site, laundry, car with driver and DAK security 24/7 at L.M. Résidence, Yaoundé.",
    ),
    alternates: alternates(lang, "/services"),
  })
}

const WHEN: [string, string][] = [["Matin, midi et soir", "Morning, noon and night"], ["Pendant le séjour", "During your stay"], ["Jour et nuit", "Day and night"], ["24 h/24", "24/7"]]

export default async function ServicesPage({ params }: P) {
  const { lang } = await params
  const c = await getContent(lang)
  const t = pick(lang)
  const services = c.services
  const inclus = c.inclus
  return (
    <>
      <PageHead
        n="01"
        eyebrow="Services"
        title={
          <>
            {t("La maison ", "The house ")}<em className="display-italic text-brass-deep">{t("s’occupe", "looks after")}</em>{t(" de vous", " you")}
          </>
        }
        intro={c.textes["Page Services"]?.texte || t("Un chef, du linge propre, un chauffeur, des agents de sécurité. Les services se demandent à la carte, sur place ou avant d’arriver.", "A chef, clean laundry, a driver, security guards. Ask for any service, on site or before you arrive.")}
      />

      {services.map((s, i) => {
        const p = s.photo
        const flip = i % 2 === 1
        const nom = s.nom.replace("Chauffeur", "chauffeur")
        return (
          <section key={s.id} data-theme="light" aria-labelledby={`s-${s.id}`} className={cn("py-[clamp(4rem,9vw,8rem)]", i % 2 ? "bg-paper-2" : "bg-paper")}>
            <div className="shell grid-12 items-center gap-y-12">
              <Figure
                photo={p}
                sizes="(min-width:1024px) 34vw, 80vw"
                parallax={12}
                className={cn(
                  "col-span-10 aspect-[4/5] md:col-span-6 lg:col-span-5",
                  flip ? "col-start-3 md:order-2 md:col-start-7 lg:col-start-8 shape-arch" : "rounded-none",
                )}
              />
              <div className={cn("col-span-12 md:col-span-6 lg:col-span-5", flip ? "md:order-1 lg:col-start-2" : "md:col-start-7 lg:col-start-7")}>
                <span className="display num text-big text-brass-deep">{String(i + 1).padStart(2, "0")}</span>
                <SplitReveal as="h2" id={`s-${s.id}`} className="display text-huge mt-6">
                  {nom}
                </SplitReveal>
                <p className="lede mt-8 text-ebony/80">{s.description}</p>
                <p className="mt-5 max-w-[46ch] text-ebony/65">{s.details}</p>
                <div className="mt-8 flex flex-wrap gap-2">
                  <Tag tone="sage" dot>
                    {t(...(WHEN[i % WHEN.length]!))}
                  </Tag>
                  <Tag>{s.prix > 0 ? `${fcfa(s.prix)}${s.periode ? ` / ${s.periode}` : ""}` : t(`Tarif ${s.periode}, sur demande`.replace("  ", " "), "Price on request")}</Tag>
                </div>
                <div className="mt-10">
                  <Button href={wa(c.contact.whatsapp, t(`Bonjour, je voudrais en savoir plus sur le service « ${nom} » de L.M. Résidence.`, `Hello, I would like to know more about the “${nom}” service at L.M. Résidence.`))} variant="outline" icon="whatsapp">
                    {t("En parler sur WhatsApp", "Ask on WhatsApp")}
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )
      })}

      <section data-theme="dark" className="bg-ebony py-[clamp(5rem,11vw,10rem)] text-paper" aria-labelledby="t-inclus">
        <div className="shell grid-12 gap-y-12">
          <div className="col-span-12 lg:col-span-5">
            <Eyebrow n={String(services.length + 1).padStart(2, "0")} tone="light">
              {t("Sans supplément", "At no extra cost")}
            </Eyebrow>
            <h2 id="t-inclus" className="display text-huge mt-8">
              {t("Toujours ", "Always ")}<em className="display-italic text-brass-light">{t("compris", "included")}</em>
            </h2>
          </div>
          <ol className="col-span-12 lg:col-span-6 lg:col-start-7">
            {inclus.map((x, i) => (
              <li key={x} className="flex items-baseline gap-6 border-t border-paper/15 py-6 last:border-b">
                <span className="label num text-brass-light">{String(i + 1).padStart(2, "0")}</span>
                <span className="serif-text text-2xl md:text-3xl">{x.replace(/\.$/, "")}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="shell mt-16 flex flex-wrap gap-3">
          <Button href="/reservation" variant="paper">
            {t("Demander une réservation", "Request a booking")}
          </Button>
          <Button href="/contact" variant="outline-light" icon="none">
            {t("Un service sur mesure", "A custom service")}
          </Button>
        </div>
      </section>
    </>
  )
}

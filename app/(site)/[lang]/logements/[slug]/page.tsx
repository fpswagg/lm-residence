import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Slideshow } from "@/components/kit/slideshow"
import { Defer } from "@/components/site/defer"
import { Rail } from "@/components/kit/rail"
import { RoomCard } from "@/components/kit/room-card"
import { Accordion } from "@/components/kit/accordion"
import { Button, Eyebrow, Tag } from "@/components/kit/button"
import { SplitReveal } from "@/components/motion/split-reveal"
import { TLink } from "@/components/site/transition"
import { fcfa } from "@/lib/logements"
import { getContent } from "@/lib/content"
import { LANGS, pick, type Lang } from "@/lib/i18n"
import { alternates, withOg } from "@/lib/seo"
import { JsonLd, roomSchema } from "@/components/site/seo"
import { showPrices, wa } from "@/lib/site"

type Params = Promise<{ lang: Lang; slug: string }>

export async function generateStaticParams() {
  const out: { lang: Lang; slug: string }[] = []
  for (const lang of LANGS) for (const l of (await getContent(lang)).logements) out.push({ lang, slug: l.slug })
  return out
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang, slug } = await params
  const t = pick(lang)
  const l = (await getContent(lang)).logements.find((x) => x.slug === slug)
  if (!l) return {}
  return withOg({
    title: l.nom,
    description: `${l.nom}, ${l.surface}, ${t(`pour ${l.capacite} personnes`, `for ${l.capacite} guests`)}, L.M. Résidence, Yaoundé. ${l.accroche}`.slice(0, 300),
    alternates: alternates(lang, `/logements/${l.slug}`),
  })
}

export default async function LogementPage({ params }: { params: Params }) {
  const { lang, slug } = await params
  const c = await getContent(lang)
  const t = pick(lang)
  const logements = c.logements
  const l = logements.find((x) => x.slug === slug)
  if (!l) notFound()
  const n = logements.indexOf(l) + 1
  const others = logements.filter((o) => o.slug !== l.slug)
  const policies = c.policies

  return (
    <>
      <JsonLd data={roomSchema(c, l)} />

      <section data-theme="light" className="bg-paper pt-[calc(var(--header-h)+clamp(2.5rem,8vh,5rem))]">
        <div className="shell">
          <nav aria-label={t("Fil d’Ariane", "Breadcrumb")} className="label flex items-center gap-3 text-ebony/50">
            <TLink href="/logements" className="link-line">
              {t("Logements", "Rooms")}
            </TLink>
            <span aria-hidden>/</span>
            <span className="num text-brass-deep" aria-current="page">
              {String(n).padStart(2, "0")} · {l.court}
            </span>
          </nav>
          <div className="mt-8 grid-12 items-end gap-y-8">
            <SplitReveal as="h1" on="gate" className="display text-giant col-span-12 lg:col-span-8">
              {l.type === "chambre" ? t("Chambre", "Room") : "Studio"} <em className="display-italic text-brass-deep">{l.court}</em>
            </SplitReveal>
            <div className="col-span-12 lg:col-span-4">
              <SplitReveal on="gate" delay={0.2} className="lede text-ebony/80">
                {l.accroche}
              </SplitReveal>
            </div>
          </div>
        </div>

        <div className="shell mt-12 md:mt-16">
          <Slideshow photos={l.photos} label={l.nom} priority sizes="(min-width:768px) 92vw, 100vw" frameClassName="aspect-[4/5] sm:aspect-[16/10] lg:aspect-[16/8]" />
        </div>
      </section>

      <section data-theme="light" className="bg-paper py-[clamp(5rem,10vw,9rem)]" aria-labelledby="t-logement">
        <div className="shell grid-12 gap-y-14">
          <div className="col-span-12 lg:col-span-4">
            <Eyebrow n="01">{t("Le logement", "The room")}</Eyebrow>
            <dl className="mt-10 grid grid-cols-[auto_auto_auto] justify-between gap-x-4 border-y border-ebony/15 py-5 lg:grid-cols-1 lg:gap-6 lg:border-y-0 lg:py-0">
              {[
                ["Surface", l.surface],
                [t("Pour", "Sleeps"), t(`${l.capacite} personne${l.capacite > 1 ? "s" : ""}`, `${l.capacite} guest${l.capacite > 1 ? "s" : ""}`)],
                [t("La nuit", "Per night"), showPrices ? fcfa(l.prix) : t("Sur demande", "On request")],
              ].map(([k, v]) => (
                <div key={k} className="lg:border-t lg:border-ebony/15 lg:pt-4">
                  <dt className="label text-ebony/50">{k}</dt>
                  <dd className="serif-text num mt-1 whitespace-nowrap text-lg sm:text-xl lg:text-3xl">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="col-span-12 lg:col-span-7 lg:col-start-6">
            <SplitReveal as="p" id="t-logement" by="words" className="serif-text text-mid leading-[1.15]">
              {l.description}
            </SplitReveal>
            <ul className="mt-8 flex flex-wrap gap-2" aria-label={t("Points forts", "Highlights")}>
              {l.highlights.map((h) => (
                <li key={h}>
                  <Tag tone="brass" dot>
                    {h}
                  </Tag>
                </li>
              ))}
            </ul>
            <h2 className="label mt-16 text-ebony/55">{t("Équipements", "Amenities")}</h2>
            <ul className="mt-4 grid border-t border-ebony/15 sm:grid-cols-2 sm:gap-x-10">
              {l.equipements.map((e, i) => (
                <li key={e} className="flex items-baseline gap-4 border-b border-ebony/15 py-4">
                  <span className="label num text-brass-deep">{String(i + 1).padStart(2, "0")}</span>
                  <span className="text-[1.05rem]">{e}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section data-theme="light" className="bg-paper-2 py-[clamp(5rem,10vw,9rem)]" aria-labelledby="t-pratique">
        <div className="shell grid-12 gap-y-10">
          <div className="col-span-12 lg:col-span-4">
            <Eyebrow n="02">{t("Bon à savoir", "Good to know")}</Eyebrow>
            <h2 id="t-pratique" className="display text-big mt-8">
              {t("Avant ", "Before ")}<em className="display-italic text-brass-deep">{t("d’arriver", "you arrive")}</em>
            </h2>
          </div>
          <Defer>
            <Accordion
              className="col-span-12 lg:col-span-7 lg:col-start-6"
              single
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
          </Defer>
        </div>
      </section>

      <section data-theme="dark" className="bg-ebony py-[clamp(5rem,11vw,10rem)] text-paper">
        <div className="shell grid-12 items-end gap-y-10">
          <div className="col-span-12 lg:col-span-8">
            <Eyebrow n="03" tone="light">
              {t("Réserver", "Book")}
            </Eyebrow>
            <p className="display text-huge mt-8">
              {l.court}, <em className="display-italic text-brass-light">{t("à vous.", "yours.")}</em>
            </p>
          </div>
          <div className="col-span-12 flex flex-col items-start gap-6 lg:col-span-4 lg:items-end">
            {showPrices && (
              <p className="serif-text num text-2xl text-paper/85">
                {fcfa(l.prix)} <span className="label text-paper/50">{t("la nuit", "per night")}</span>
              </p>
            )}
            <div className="flex flex-wrap gap-3">
              <Button href={`/reservation?logement=${l.slug}`} variant="paper">
                {t("Demander ces dates", "Ask for these dates")}
              </Button>
              <Button href={wa(c.contact.whatsapp, t(`Bonjour, je suis intéressé(e) par le ${l.nom} à L.M. Résidence.`, `Hello, I am interested in the ${l.nom} at L.M. Résidence.`))} variant="outline-light" icon="whatsapp">
                WhatsApp
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section data-theme="light" className="bg-paper py-[clamp(5rem,10vw,9rem)]" aria-labelledby="t-autres">
        <Defer>
          <Rail
            label={t("Les autres logements", "The other rooms")}
            head={
              <div>
                <Eyebrow n="04">{t("Les autres portes", "The other doors")}</Eyebrow>
                <h2 id="t-autres" className="display text-big mt-6">
                  {t("Voir ", "Look ")}<em className="display-italic text-brass-deep">{t("ailleurs", "around")}</em>
                </h2>
              </div>
            }
            itemClassName="w-[78vw] sm:w-[44vw] lg:w-[29vw]"
          >
            {others.map((o) => (
              <RoomCard key={o.slug} room={o} n={logements.indexOf(o) + 1} arch />
            ))}
          </Rail>
        </Defer>
      </section>
    </>
  )
}

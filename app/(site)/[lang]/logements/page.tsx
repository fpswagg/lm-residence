import type { Metadata } from "next"
import { PageHead } from "@/components/kit/page-head"
import { Slideshow } from "@/components/kit/slideshow"
import { Defer } from "@/components/site/defer"
import { Button, Tag } from "@/components/kit/button"
import { SplitReveal } from "@/components/motion/split-reveal"
import { fcfa } from "@/lib/logements"
import { getContent, housePhoto } from "@/lib/content"
import { inWords, pick, type Lang } from "@/lib/i18n"
import { alternates, withOg } from "@/lib/seo"
import { showPrices } from "@/lib/site"
import { cn } from "@/lib/utils"

type P = { params: Promise<{ lang: Lang }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params
  const t = pick(lang)
  return withOg({
    title: t("Logements", "Rooms"),
    description: t(
      "Studios et chambre à L.M. Résidence, Yaoundé : climatisation, Wi-Fi, Canal+, cuisine équipée.",
      "Studios and a room at L.M. Résidence, Yaoundé: air conditioning, Wi-Fi, Canal+, equipped kitchen.",
    ),
    alternates: alternates(lang, "/logements"),
  })
}

export default async function LogementsPage({ params }: P) {
  const { lang } = await params
  const c = await getContent(lang)
  const t = pick(lang)
  const logements = c.logements
  return (
    <>
      <PageHead
        n="01"
        eyebrow={t("Les logements", "The rooms")}
        title={
          <>
            <span className="capitalize">{inWords(lang, logements.length)}</span> <em className="display-italic text-brass-deep">{t("portes", "doors")}</em>
          </>
        }
        intro={c.textes["Page Logements"]?.texte || t("Chacun a son caractère; tous ont la climatisation, le Wi-Fi, Canal+ et la maison autour.", "Each has its own character; all have air conditioning, Wi-Fi, Canal+ and the house around them.")}
        photo={housePhoto(lang, "fauteuil-jp")}
      >
        <nav aria-label={t("Aller à un logement", "Go to a room")} className="mt-12">
          <ol className="grid grid-cols-2 gap-x-6 border-t border-ebony/15">
            {logements.map((l, i) => (
              <li key={l.slug} className="border-b border-ebony/15">
                <a href={`#${l.slug}`} className="group flex items-baseline gap-3 py-4">
                  <span className="label num text-brass-deep">{String(i + 1).padStart(2, "0")}</span>
                  <span className="serif-text text-base transition-transform sm:text-lg duration-700 ease-expo group-hover:translate-x-1">{l.court}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </PageHead>

      {logements.map((l, i) => {
        const dark = i % 2 === 1
        return (
          <section
            key={l.slug}
            id={l.slug}
            data-theme={dark ? "dark" : "light"}
            aria-labelledby={`t-${l.slug}`}
            className={cn("scroll-mt-0 py-[clamp(5rem,11vw,10rem)]", dark ? "bg-ebony text-paper" : i === 0 ? "bg-paper-2" : "bg-paper")}
          >
            <div className="shell grid-12 gap-y-14">
              <div className={cn("col-span-12 lg:col-span-7", dark && "lg:order-2 lg:col-start-6")}>
                <Defer>
                  <Slideshow
                    photos={l.photos}
                    label={l.nom}
                    tone={dark ? "light" : "dark"}
                    sizes="(min-width:1024px) 56vw, 92vw"
                    frameClassName={cn("aspect-[4/5] sm:aspect-[4/3]", i % 2 === 0 ? "" : "lg:aspect-[5/4]")}
                  />
                </Defer>
              </div>

              <div className={cn("col-span-12 flex flex-col lg:col-span-4", dark ? "lg:order-1 lg:col-start-1" : "lg:col-start-9")}>
                <span className={cn("display num text-big", dark ? "text-brass-light" : "text-brass-deep")}>{String(i + 1).padStart(2, "0")}</span>
                <p className={cn("label mt-10", dark ? "text-paper/55" : "text-ebony/55")}>{l.type === "chambre" ? t("Chambre", "Room") : "Studio"}</p>
                <SplitReveal as="h2" id={`t-${l.slug}`} className="display mt-3 text-[clamp(3rem,6.4vw,6.5rem)]">
                  {l.court}
                </SplitReveal>
                <p className={cn("lede mt-6", dark ? "text-paper/80" : "text-ebony/80")}>{l.accroche}</p>

                <dl className={cn("mt-10 grid grid-cols-[1fr_1fr_1.35fr] gap-x-3 border-y py-5", dark ? "border-paper/15" : "border-ebony/15")}>
                  {[
                    ["Surface", l.surface],
                    [t("Pour", "Sleeps"), `${l.capacite} ${t("pers.", "guests")}`],
                    [t("La nuit", "Per night"), showPrices ? fcfa(l.prix) : t("Sur demande", "On request")],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className={cn("label", dark ? "text-paper/50" : "text-ebony/50")}>{k}</dt>
                      <dd className="serif-text num mt-1 text-lg xl:text-xl">{v}</dd>
                    </div>
                  ))}
                </dl>

                <ul className="mt-6 flex flex-wrap gap-2" aria-label={t("Points forts", "Highlights")}>
                  {l.highlights.map((h) => (
                    <li key={h}>
                      <Tag tone={dark ? "light" : "dark"}>{h}</Tag>
                    </li>
                  ))}
                </ul>

                <div className="mt-10 flex flex-wrap items-center gap-3 lg:mt-auto lg:pt-10">
                  <Button href={`/logements/${l.slug}`} variant={dark ? "paper" : "solid"}>
                    {t("Voir le logement", "See the room")}
                  </Button>
                  <Button href={`/reservation?logement=${l.slug}`} variant={dark ? "outline-light" : "outline"} icon="none">
                    {t("Réserver", "Book")}
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )
      })}

      <section data-theme="light" className="bg-paper py-[clamp(5rem,10vw,9rem)]">
        <div className="shell flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <p className="display text-big max-w-[14ch]">
            {t("Pas sûr du ", "Not sure ")}<em className="display-italic text-brass-deep">{t("bon choix ?", "which one?")}</em>
          </p>
          <div className="flex flex-col items-start gap-4">
            <p className="max-w-[34ch] text-ebony/70">{t("Dites-nous vos dates et combien vous êtes : on vous propose le logement qui convient.", "Tell us your dates and how many you are: we will suggest the right room.")}</p>
            <Button href="/contact" variant="link">
              {t("Nous écrire", "Write to us")}
            </Button>
          </div>
        </div>
      </section>
    </>
  )
}

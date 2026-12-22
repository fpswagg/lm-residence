import type { Metadata } from "next"
import { PageHead } from "@/components/kit/page-head"
import { Button, Eyebrow } from "@/components/kit/button"
import { Figure } from "@/components/motion/figure"
import { SplitReveal } from "@/components/motion/split-reveal"

import { getContent, housePhoto } from "@/lib/content"
import { pick, type Lang } from "@/lib/i18n"
import { alternates, withOg } from "@/lib/seo"

type P = { params: Promise<{ lang: Lang }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params
  const t = pick(lang)
  return withOg({
    title: t("La maison", "The house"),
    description: t("L’histoire, les valeurs et l’équipe de L.M. Résidence, maison d’hôtes à Yaoundé : bois sculpté, accueil chaleureux, sécurité 24 h/24.", "The story, values and team of L.M. Résidence, a guest house in Yaoundé: carved wood, a warm welcome, security 24/7."),
    alternates: alternates(lang, "/a-propos"),
  })
}

export default async function AboutPage({ params }: P) {
  const { lang } = await params
  const c = await getContent(lang)
  const t = pick(lang)
  const values = c.valeurs.map((v) => ({ t: v.titre, d: v.description }))
  const [h0, ...hRest] = c.histoire
  return (
    <>
      <PageHead
        n="01"
        eyebrow={t("La maison", "The house")}
        title={
          <>
            {t("Une maison, ", "A house, ")}<em className="display-italic text-brass-deep">{t("pas un hôtel", "not a hotel")}</em>
          </>
        }
        intro={c.textes["Page À propos"]?.texte || t("L.M. Résidence est née d’une idée simple : offrir à Yaoundé un lieu où le confort artisanal rencontre l’exigence d’aujourd’hui.", "L.M. Résidence started from a simple idea: a place in Yaoundé where handmade comfort meets today’s standards.")}
        photo={housePhoto(lang, "sculptures")}
      />

      <section data-theme="light" className="bg-paper py-[clamp(4rem,9vw,8rem)]" aria-labelledby="t-histoire">
        <div className="shell grid-12 items-center gap-y-12">
          <Figure photo={housePhoto(lang, "salon-commun")} sizes="(min-width:1024px) 40vw, 90vw" className="col-span-12 aspect-[4/5] md:col-span-6 lg:col-span-5" />
          <div className="col-span-12 md:col-span-6 lg:col-span-5 lg:col-start-8">
            <Eyebrow n="02">{t("Notre histoire", "Our story")}</Eyebrow>
            <SplitReveal as="h2" id="t-histoire" className="display text-huge mt-8">
              {t("Chaque détail, ", "Every detail, ")}<em className="display-italic text-brass-deep">{t("choisi", "chosen")}</em>
            </SplitReveal>
            <div className="mt-8 space-y-5 text-ebony/75">
              {h0 && <p className="lede text-ebony/85">{h0}</p>}
              {hRest.map((x) => (
                <p key={x}>{x}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section data-theme="dark" className="bg-ebony py-[clamp(5rem,11vw,10rem)] text-paper" aria-labelledby="t-valeurs">
        <div className="shell">
          <Eyebrow n="03" tone="light">{t("Nos valeurs", "Our values")}</Eyebrow>
          <h2 id="t-valeurs" className="display text-huge mt-8 max-w-[14ch]">
            {t("Ce qui nous ", "What we ")}<em className="display-italic text-brass-light">{t("tient", "stand for")}</em>
          </h2>
          <ol className="mt-16 grid gap-x-10 md:grid-cols-2">
            {values.map((v, i) => (
              <li key={v.t} className="group/v border-t border-paper/15 py-10">
                <span className="label num text-brass-light">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="display text-big mt-4 transition-transform duration-700 ease-expo group-hover/v:translate-x-3">{v.t}</h3>
                <p className="mt-4 max-w-[40ch] text-paper/65">{v.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section data-theme="light" className="bg-paper-2 py-[clamp(4rem,9vw,8rem)]" aria-labelledby="t-equipe">
        <div className="shell grid-12 items-center gap-y-12">
          <div className="col-span-12 md:order-1 md:col-span-6 lg:col-span-5 lg:col-start-2">
            <Eyebrow n="04">{t("L’équipe", "The team")}</Eyebrow>
            <SplitReveal as="h2" id="t-equipe" className="display text-huge mt-8">
              {t("Comme ", "Just like ")}<em className="display-italic text-brass-deep">{t("chez vous", "home")}</em>
            </SplitReveal>
            <div className="mt-8 space-y-5 text-ebony/75">
              <p>{t("Une équipe expérimentée, formée à l’hospitalité, attentive à vos besoins avant même que vous les formuliez.", "An experienced team, trained in hospitality, that sees what you need before you ask.")}</p>
              <p>{t("De la réception à l’entretien, en passant par la cuisine et le chauffeur, nous tenons à une atmosphère chaleureuse, où l’on se sent attendu.", "From the front desk to housekeeping, the kitchen and the driver, we keep a warm feeling where you are always expected.")}</p>
            </div>
          </div>
          <Figure photo={housePhoto(lang, "accueil")} sizes="(min-width:1024px) 34vw, 80vw" className="col-span-10 col-start-3 aspect-[3/4] shape-arch md:order-2 md:col-span-5 md:col-start-8" />
        </div>
      </section>

      <section data-theme="light" className="bg-paper py-[clamp(5rem,10vw,9rem)]">
        <div className="shell flex flex-col items-start gap-10 md:flex-row md:items-end md:justify-between">
          <h2 className="display text-huge max-w-[12ch]">
            {t("Venez ", "Come and ")}<em className="display-italic text-brass-deep">{t("voir", "see")}</em>
          </h2>
          <div className="flex flex-wrap gap-3">
            <Button href="/reservation">{t("Réserver", "Book")}</Button>
            <Button href="/contact" variant="outline" icon="none">{t("Nous écrire", "Write to us")}</Button>
          </div>
        </div>
      </section>
    </>
  )
}

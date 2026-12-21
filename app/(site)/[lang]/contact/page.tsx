import type { Metadata } from "next"
import { PageHead } from "@/components/kit/page-head"
import { Eyebrow } from "@/components/kit/button"
import { ContactForm } from "@/components/forms/contact-form"
import { photo } from "@/lib/photos"
import { site, tel, wa } from "@/lib/site"
import { getContent } from "@/lib/content"
import { pick, type Lang } from "@/lib/i18n"
import { alternates, withOg } from "@/lib/seo"

type P = { params: Promise<{ lang: Lang }> }

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { lang } = await params
  const t = pick(lang)
  const c = await getContent(lang)
  return withOg({
    title: "Contact",
    description: t(`Écrire ou appeler L.M. Résidence, ${c.contact.address}. Réponse sous 24 heures, WhatsApp disponible.`, `Write to or call L.M. Résidence, ${c.contact.address}. Reply within 24 hours, WhatsApp available.`),
    alternates: alternates(lang, "/contact"),
  })
}

export default async function ContactPage({ params }: P) {
  const { lang } = await params
  const c = await getContent(lang)
  const t = pick(lang)
  const { phone, whatsapp, email, address } = c.contact
  return (
    <>
      <PageHead
        n="01"
        eyebrow="Contact"
        title={
          <>
            {t("Écrivez-", "Write to ")}<em className="display-italic text-brass-deep">{t("nous", "us")}</em>
          </>
        }
        intro={t("Une question, des dates, un long séjour ? Nous répondons sous 24 heures. Pour aller plus vite, WhatsApp.", "A question, dates, a long stay? We reply within 24 hours. For a faster answer, use WhatsApp.")}
        photo={photo("facade-2")}
      />
      <section data-theme="light" className="bg-paper-2 py-[clamp(5rem,10vw,9rem)]">
        <div className="shell grid-12 gap-y-16">
          <aside className="col-span-12 space-y-12 lg:col-span-4">
            <div>
              <Eyebrow n="02">{t("Nous joindre", "Reach us")}</Eyebrow>
              <ul className="mt-8 space-y-3">
                <li>
                  <a href={tel(phone)} className="serif-text link-line num text-3xl">
                    {phone}
                  </a>
                </li>
                <li>
                  <a href={wa(whatsapp)} target="_blank" rel="noopener" className="serif-text link-line text-3xl">
                    WhatsApp
                  </a>
                </li>
                {email && (
                  <li>
                    <a href={`mailto:${email}`} className="link-line text-lg">
                      {email}
                    </a>
                  </li>
                )}
              </ul>
            </div>
            <div>
              <p className="label text-ebony/50">{t("Adresse", "Address")}</p>
              <address className="mt-3 not-italic leading-relaxed text-ebony/80">
                {site.longName}
                <br />
                {address}
                <br />
                {site.addressHint[lang]}
              </address>
            </div>
            <div>
              <p className="label text-ebony/50">{t("Accueil", "Front desk")}</p>
              <dl className="mt-3 border-t border-ebony/15">
                {c.horaires.map(({ jours: d, heures: h }) => (
                  <div key={d} className="flex justify-between gap-4 border-b border-ebony/15 py-3">
                    <dt>{d}</dt>
                    <dd className="num text-ebony/70">{h}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-sm text-ebony/55">{t("La sécurité veille 24 h/24 : les arrivées tardives s’organisent.", "Security is on duty 24/7: late arrivals are fine, just tell us.")}</p>
            </div>
          </aside>
          <div className="col-span-12 lg:col-span-7 lg:col-start-6">
            <Eyebrow n="03">{t("Votre message", "Your message")}</Eyebrow>
            <div className="mt-10">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

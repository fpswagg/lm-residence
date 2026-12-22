import { TLink } from "./transition"
import { Magnetic } from "@/components/motion/magnetic"
import { SplitReveal } from "@/components/motion/split-reveal"
import { ArrowIcon, WhatsAppIcon } from "./icons"
import { navOf, site, tel, wa } from "@/lib/site"
import { pick, type Lang } from "@/lib/i18n"
import type { Content } from "@/lib/content"

/** Pied de page: une invitation en très grand, les coordonnées, puis le nom qui déborde du bas. */
export function Footer({ lang, c }: { lang: Lang; c: Content }) {
  const t = pick(lang)
  const nav = navOf(lang)
  const year = new Date().getFullYear()
  return (
    <footer data-theme="dark" className="relative overflow-hidden bg-ebony text-paper">
      <div className="shell pt-[clamp(6rem,14vw,12rem)]">
        <p className="label mb-8 text-brass-light">{t("Séjour court ou long", "Short or long stays")}</p>
        <SplitReveal as="h2" className="display text-huge max-w-[12ch]">
          {t("La porte est ", "The door is ")}<em className="display-italic text-brass-light">{t("ouverte", "open")}</em>.
        </SplitReveal>
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <Magnetic>
            <TLink
              href="/reservation"
              className="label group inline-flex h-14 items-center gap-4 rounded-full bg-paper px-8 text-ebony transition-colors duration-500 hover:bg-brass-light"
            >
              {t("Demander une réservation", "Ask to book")}
              <ArrowIcon className="size-4 transition-transform duration-500 group-hover:translate-x-1" />
            </TLink>
          </Magnetic>
          <Magnetic>
            <a
              href={wa(c.contact.whatsapp, t("Bonjour, je souhaite réserver à L.M. Résidence.", "Hello, I would like to book at L.M. Résidence."))}
              target="_blank"
              rel="noopener"
              className="label inline-flex h-14 items-center gap-3 rounded-full border border-paper/25 px-7 transition-colors duration-500 hover:border-paper"
            >
              <WhatsAppIcon className="size-4" />
              WhatsApp
            </a>
          </Magnetic>
        </div>

        <div className="mt-[clamp(5rem,10vw,9rem)] grid grid-cols-2 gap-x-6 gap-y-10 border-t border-paper/12 pt-10 md:grid-cols-4">
          <div className="max-md:col-span-2">
            <p className="label mb-4 text-paper/45">{t("Adresse", "Address")}</p>
            <address className="not-italic leading-relaxed text-paper/85">
              {site.longName}
              <br />
              {c.contact.address}
              <br />
              {site.addressHint[lang]}
            </address>
          </div>
          {/* Phones: address and contact take the full width, so the e-mail address fits on its line. */}
          <div className="max-md:col-span-2">
            <p className="label mb-4 text-paper/45">{t("Nous joindre", "Reach us")}</p>
            <ul className="space-y-2 text-paper/85">
              <li><a className="link-line" href={tel(c.contact.phone)}>{c.contact.phone}</a></li>
              <li><a className="link-line" href={wa(c.contact.whatsapp)} target="_blank" rel="noopener">WhatsApp</a></li>
              {c.contact.email && <li className="[overflow-wrap:anywhere]"><a className="link-line" href={`mailto:${c.contact.email}`}>{c.contact.email}</a></li>}
            </ul>
          </div>
          <div>
            <p className="label mb-4 text-paper/45">{t("La résidence", "The residence")}</p>
            <ul className="space-y-2 text-paper/85">
              {nav.map((l) => (
                <li key={l.href}><TLink className="link-line" href={l.href}>{l.label}</TLink></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="label mb-4 text-paper/45">{t("Suivre", "Follow")}</p>
            <ul className="space-y-2 text-paper/85">
              {c.contact.facebook && <li><a className="link-line" href={c.contact.facebook} target="_blank" rel="noopener">Facebook</a></li>}
              {c.contact.instagram && <li><a className="link-line" href={c.contact.instagram} target="_blank" rel="noopener">Instagram</a></li>}
              <li><TLink className="link-line" href="/politiques">{t("Politiques & conditions", "Policies & terms")}</TLink></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="shell mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-paper/12 py-6 text-paper/45">
        <p className="label">© {year} {site.longName}</p>
        <p className="label">{t("Yaoundé · Cameroun", "Yaoundé · Cameroon")}</p>
      </div>

      <p aria-hidden className="display pointer-events-none select-none whitespace-nowrap text-center text-[17.4vw] leading-[0.72] text-paper/[0.06] translate-y-[8%]">
        Lucien Marie
      </p>
    </footer>
  )
}

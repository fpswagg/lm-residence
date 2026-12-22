import type React from "react"
import { Suspense } from "react"
import type { Metadata, Viewport } from "next"
import { notFound } from "next/navigation"
import { Geist } from "next/font/google"
import localFont from "next/font/local"
import "../../globals.css"
import { MotionProvider } from "@/components/motion/motion-provider"
import { TransitionProvider } from "@/components/site/transition"
import { Preloader } from "@/components/site/preloader"
import { Header } from "@/components/site/header"
import { Footer } from "@/components/site/footer"
import { Cursor } from "@/components/site/cursor"
import { WhatsAppFloat } from "@/components/site/whatsapp-float"
import { LangProvider } from "@/components/site/lang"
import { JsonLd, businessSchema } from "@/components/site/seo"
import { getContent } from "@/lib/content"
import { isLang, LANGS, ogLocale, pick, type Lang } from "@/lib/i18n"
import { site } from "@/lib/site"
import { alternates } from "@/lib/seo"

// Fraunces cut down to the axis values the site uses (scripts/fonts.py): same look, far fewer bytes
// before the first photo. The italic is its own file, not preloaded.
const fraunces = localFont({
  src: "../../fonts/fraunces.woff2",
  weight: "300 500",
  style: "normal",
  variable: "--font-fraunces",
  display: "swap",
  adjustFontFallback: "Times New Roman",
})
const frauncesItalic = localFont({
  src: "../../fonts/fraunces-italic.woff2",
  weight: "300 350",
  style: "italic",
  variable: "--font-fraunces-italic",
  display: "swap",
  preload: false,
  adjustFontFallback: "Times New Roman",
})
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" })

type Params = Promise<{ lang: string }>

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }))
export const dynamicParams = false

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { lang } = await params
  if (!isLang(lang)) return {}
  const c = await getContent(lang)
  const t = pick(lang)
  const title = c.seo.titre || t("L.M. Résidence — Studios et chambre à Yaoundé", "L.M. Résidence — Studios and a room in Yaoundé")
  return {
    metadataBase: new URL(site.url),
    title: { default: title, template: "%s — L.M. Résidence" },
    description: c.seo.description,
    keywords: c.seo.motsCles,
    alternates: alternates(lang, "/"),
    openGraph: {
      type: "website",
      locale: ogLocale(lang),
      alternateLocale: ogLocale(lang === "fr" ? "en" : "fr"),
      siteName: site.name,
      title,
      description: c.seo.description,
    },
    twitter: { card: "summary_large_image" },
    icons: { icon: "/logo.png", shortcut: "/logo.png", apple: "/logo.png" },
  }
}

export const viewport: Viewport = {
  themeColor: "#f3ede3",
  width: "device-width",
  viewportFit: "cover",
  initialScale: 1,
}

/** Avant le premier rendu: « js » (le préloader peut s'afficher) et « seen » (déjà vu, ou moins
 *  d'animations demandées: on le saute). */
const boot = `(function(d){var h=d.documentElement;h.classList.add('js');try{if(sessionStorage.getItem('lm-seen')||matchMedia('(prefers-reduced-motion: reduce), (max-width: 767px)').matches)h.classList.add('seen')}catch(e){h.classList.add('seen')}})(document)`

export default async function RootLayout({ children, params }: { children: React.ReactNode; params: Params }) {
  const { lang: raw } = await params
  if (!isLang(raw)) notFound()
  const lang: Lang = raw
  const c = await getContent(lang)
  const t = pick(lang)
  return (
    <html lang={lang} className={`${fraunces.variable} ${frauncesItalic.variable} ${geist.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
        <JsonLd data={businessSchema(c)} />
      </head>
      <body>
        <LangProvider lang={lang} content={{ ...c, galerie: [], services: [], histoire: [], valeurs: [] }}>
          <MotionProvider>
            <TransitionProvider>
              <a
                href="#contenu"
                className="label fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-ebony px-5 py-3 text-paper focus:translate-y-0"
              >
                {t("Aller au contenu", "Skip to content")}
              </a>
              {/* Suspense boundaries let React hydrate the page in pieces instead of one long task. */}
              <Preloader />
              <Suspense>
                <Header />
              </Suspense>
              <main id="contenu">
                <Suspense>{children}</Suspense>
              </main>
              <Suspense>
                <Footer lang={lang} c={c} />
              </Suspense>
              <Suspense>
                <WhatsAppFloat />
                <Cursor />
              </Suspense>
              <div className="grain" aria-hidden />
            </TransitionProvider>
          </MotionProvider>
        </LangProvider>
      </body>
    </html>
  )
}

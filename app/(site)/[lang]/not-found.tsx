"use client"

import { Button } from "@/components/kit/button"
import { useT } from "@/components/site/lang"

export default function NotFound() {
  const t = useT()
  return (
    <section data-theme="light" className="bg-paper pb-[clamp(5rem,10vw,9rem)] pt-[calc(var(--header-h)+clamp(3rem,10vh,7rem))]">
      <div className="shell">
        <p className="label num text-brass-deep">404</p>
        <h1 className="display text-giant mt-8">
          {t("Cette page ", "This page ")}
          <em className="display-italic text-brass-deep">{t("n’existe pas.", "does not exist.")}</em>
        </h1>
        <p className="lede mt-8 max-w-[40ch] text-ebony/75">{t("Le lien est peut-être ancien. Revenez à l’accueil ou voyez nos logements.", "The link may be old. Go back home or see our rooms.")}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button href="/">{t("Accueil", "Home")}</Button>
          <Button href="/logements" variant="outline" icon="none">{t("Les logements", "The rooms")}</Button>
        </div>
      </div>
    </section>
  )
}

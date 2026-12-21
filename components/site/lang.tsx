"use client"

import { createContext, useContext, type ReactNode } from "react"
import { pick, type Lang } from "@/lib/i18n"
import type { Content } from "@/lib/content"

type Ctx = { lang: Lang; c: Content }
const LangContext = createContext<Ctx | null>(null)

/** La langue de la page et le contenu SSS déjà traduit, pour les composants client. */
export function LangProvider({ lang, content, children }: { lang: Lang; content: Content; children: ReactNode }) {
  return <LangContext.Provider value={{ lang, c: content }}>{children}</LangContext.Provider>
}

function useCtx(): Ctx {
  const v = useContext(LangContext)
  if (!v) throw new Error("LangProvider manquant")
  return v
}

export const useLang = () => useContext(LangContext)?.lang ?? "fr"
export const useContent = () => useCtx().c
/** t("Bonjour", "Hello") */
export const useT = () => pick(useLang())

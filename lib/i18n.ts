/** Two languages, same level: French at /, English at /en. */
export type Lang = "fr" | "en"
export const LANGS: Lang[] = ["fr", "en"]
export const isLang = (v: unknown): v is Lang => v === "fr" || v === "en"

/** A path of the site in a language: lp("en", "/logements") → "/en/logements". */
export function lp(lang: Lang, path: string): string {
  if (lang === "fr" || !path.startsWith("/") || path.startsWith("/en/") || path === "/en") return path
  return path === "/" ? "/en" : `/en${path}`
}

/** The same path without its language part. */
export const unlang = (path: string) => (path === "/en" || path === "/fr" ? "/" : /^\/(en|fr)\//.test(path) ? path.slice(3) : path)

/** Picks the French or English copy. */
/** French typography: a no-break space before ? ! : ; » and after «, so they never start a line alone. */
export const frSpaces = (s: string) => s.replace(/ ([?!:;»])/g, "\u00a0$1").replace(/« /g, "«\u00a0")

export const pick = (lang: Lang) => (fr: string, en: string) => (lang === "en" ? en : frSpaces(fr))

export const intl = (lang: Lang) => (lang === "en" ? "en-GB" : "fr-FR")
export const ogLocale = (lang: Lang) => (lang === "en" ? "en_GB" : "fr_FR")

/** 40000 → « 40 000 FCFA », with no-break spaces: a price never splits over two lines. */
export const fcfa = (n: number) => `${new Intl.NumberFormat("fr-FR").format(Math.round(n)).replace(/\s/g, "\u00a0")}\u00a0FCFA`

const WORDS = {
  fr: ["zéro", "une", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf", "dix"],
  en: ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"],
}
/** 4 → « quatre » / "four" (au-delà de dix: le chiffre). */
export const inWords = (lang: Lang, n: number) => WORDS[lang][n] ?? String(n)

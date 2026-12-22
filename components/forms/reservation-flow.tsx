"use client"

import Image from "next/image"
import { useSearchParams } from "next/navigation"
import { useEffect, useRef, useState, type FormEvent } from "react"
import { addDays, format, isBefore } from "date-fns"
import { gsap, reducedMotion } from "@/components/motion/gsap-core"
import { useLenis } from "@/components/motion/motion-provider"
import { DateRange, fmtDay, nights, type Range } from "@/components/kit/date-range"
import { Choice, Field, Honeypot, TextArea } from "@/components/kit/field"
import { Button, Tag } from "@/components/kit/button"
import { Progress, pad } from "@/components/kit/controls"
import { Sent, SendError } from "@/components/kit/form-status"
import { fcfa } from "@/lib/logements"
import { useContent, useLang } from "@/components/site/lang"
import { pick } from "@/lib/i18n"
import { reservationSchema, fieldErrors } from "@/lib/schemas"
import { showPrices, wa } from "@/lib/site"
import { cn } from "@/lib/utils"

const iso = (d?: Date) => (d ? format(d, "yyyy-MM-dd") : "")

/** Réservation en quatre temps: dates → logement → coordonnées → récapitulatif. */
export function ReservationFlow() {
  const lang = useLang()
  const t = pick(lang)
  const c = useContent()
  const logements = c.logements
  const STEPS = [t("Dates", "Dates"), t("Logement", "Room"), t("Coordonnées", "Your details"), t("Récapitulatif", "Summary")]
  const params = useSearchParams()
  const pre = params.get("logement") ?? ""
  const preSlug = logements.find((l) => l.slug === pre || String(l.id) === pre)?.slug ?? ""
  const lenis = useLenis()

  const [step, setStep] = useState(0)
  const [range, setRange] = useState<Range>({})
  const [guests, setGuests] = useState("2")
  const [slug, setSlug] = useState(preSlug)
  const [who, setWho] = useState({ nom: "", email: "", telephone: "", message: "", site: "" })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [reference, setReference] = useState("")
  const [taken, setTaken] = useState<Record<string, Set<string>>>({})

  // Nights already taken in SSS, per room.
  const loadTaken = () =>
    fetch("/api/disponibilites", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { rooms?: Record<string, string[]> } | null) => {
        if (j?.rooms) setTaken(Object.fromEntries(Object.entries(j.rooms).map(([k, v]) => [k, new Set(v)])))
      })
      .catch(() => undefined)
  useEffect(() => {
    void loadTaken()
  }, [])

  // Calendar: one room chosen → its nights; else only nights when every room is taken.
  const blocked = (() => {
    if (slug) return taken[slug] ?? new Set<string>()
    const sets = logements.map((l) => taken[l.slug] ?? new Set<string>())
    if (!sets.length) return new Set<string>()
    return new Set([...sets[0]!].filter((d) => sets.every((x) => x.has(d))))
  })()
  const freeFor = (roomSlug: string) => {
    if (!range.from || !range.to) return true
    const set = taken[roomSlug]
    if (!set) return true
    for (let d = range.from; isBefore(d, range.to); d = addDays(d, 1)) if (set.has(iso(d))) return false
    return true
  }
  const paiement = c.policies.find((x) => x.id === "paiement")?.meta
  const annulation = c.policies.find((x) => x.id === "annulation")?.meta
  const panel = useRef<HTMLDivElement>(null)
  const top = useRef<HTMLDivElement>(null)
  const dir = useRef(1)

  const room = logements.find((l) => l.slug === slug)
  const n = nights(range)
  const payload = {
    ...who,
    logement: slug,
    dateArrivee: iso(range.from),
    dateDepart: iso(range.to),
    nombrePersonnes: guests,
    lang,
  }

  // Changement d'étape: le panneau sort, le suivant entre dans le sens de la marche.
  useEffect(() => {
    const el = panel.current
    if (!el) return
    const y = top.current ? top.current.getBoundingClientRect().top + window.scrollY - 120 : 0
    if (window.scrollY > y) lenis ? lenis.scrollTo(y, { duration: 0.8 }) : window.scrollTo({ top: y })
    if (reducedMotion()) return
    gsap.fromTo(el, { opacity: 0, x: 40 * dir.current, clipPath: dir.current > 0 ? "inset(0% 0% 0% 8%)" : "inset(0% 8% 0% 0%)" }, { opacity: 1, x: 0, clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "lm", clearProps: "clipPath,transform" })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  const check = (s: number) => {
    const e: Record<string, string> = {}
    if (s === 0) {
      if (!range.from || !range.to) e.dates = t("Choisissez une date d’arrivée et une date de départ.", "Pick an arrival date and a departure date.")
    }
    if (s === 1) {
      if (!room) e.logement = t("Choisissez un logement.", "Pick a room.")
      else if (!freeFor(room.slug)) e.logement = t(`${room.court} est déjà pris à ces dates. Choisissez un autre logement ou d’autres dates.`, `${room.court} is already taken on these dates. Pick another room or other dates.`)
      else if (Number(guests) > room.capacite) e.logement = t(`${room.court} accueille ${room.capacite} personnes au plus.`, `${room.court} sleeps ${room.capacite} at most.`)
    }
    if (s >= 2) {
      const r = reservationSchema(lang).safeParse(payload)
      if (!r.success) Object.assign(e, fieldErrors(r.error))
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const goto = (s: number) => {
    if (s > step) {
      for (let i = step; i < s; i++) if (!check(i)) return
    } else setErrors({})
    dir.current = s > step ? 1 : -1
    setStep(s)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (step < 3) return goto(step + 1)
    if (!check(3)) return setStep(2)
    setStatus("sending")
    try {
      const r = await fetch("/api/reservations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      if (r.status === 400) {
        const j = await r.json().catch(() => ({}))
        setErrors(j.fields ?? {})
        setStatus("idle")
        setStep(j.fields?.dateArrivee || j.fields?.dateDepart ? 0 : 2)
        return
      }
      if (r.status === 409) {
        const j = await r.json().catch(() => ({}))
        await loadTaken()
        setErrors({ logement: j.message || t("Ce logement est déjà pris à ces dates.", "This room is already taken on these dates.") })
        setStatus("idle")
        dir.current = -1
        setStep(1)
        return
      }
      if (!r.ok) throw new Error(String(r.status))
      const j = await r.json().catch(() => ({}))
      setReference(j.reference ?? "")
      setStatus("sent")
    } catch {
      setStatus("error")
    }
  }

  const setW = (k: keyof typeof who) => (e: { target: { value: string } }) => {
    setWho((s) => ({ ...s, [k]: e.target.value }))
    if (errors[k]) setErrors(({ [k]: _, ...rest }) => rest)
  }

  if (status === "sent") {
    const du = range.from ? fmtDay(range.from, lang) : ""
    const au = range.to ? fmtDay(range.to, lang) : ""
    const waText = t(
      `Bonjour, je suis ${who.nom}. Je viens de demander le ${room?.nom} à L.M. Résidence, du ${du} au ${au}, pour ${guests} personne(s).${reference ? ` Référence : ${reference}.` : ""}`,
      `Hello, I am ${who.nom}. I just asked for the ${room?.nom} at L.M. Résidence, from ${du} to ${au}, for ${guests} guest(s).${reference ? ` Reference: ${reference}.` : ""}`,
    )
    return (
      <Sent title={<>{t("Demande ", "Request ")}<em className="display-italic text-brass-deep">{t("reçue.", "received.")}</em></>} className="py-10">
        <p>
          {t(
            `${room?.nom}, du ${du} au ${au}. Ces dates sont gardées pour vous. Nous vous appelons sous 24 heures pour confirmer et parler de l’acompte.`,
            `${room?.nom}, from ${du} to ${au}. These dates are held for you. We will call you within 24 hours to confirm and talk about the deposit.`,
          )}
          {reference && <> {t("Votre référence : ", "Your reference: ")}<span className="num">{reference}</span>.</>}
        </p>
        <p className="mt-4 text-ebony/70">{t("Pour aller plus vite, envoyez aussi votre demande sur WhatsApp :", "For a faster answer, send your request on WhatsApp too:")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button href={wa(c.contact.whatsapp, waText)} variant="solid" icon="whatsapp">
            {t("Envoyer sur WhatsApp", "Send on WhatsApp")}
          </Button>
          <Button href="/" variant="link">
            {t("Retour à l’accueil", "Back to home")}
          </Button>
        </div>
      </Sent>
    )
  }

  return (
    <form onSubmit={submit} noValidate aria-label={t("Demande de réservation", "Booking request")} className="relative">
      <Honeypot value={who.site} onChange={(x) => setWho((s) => ({ ...s, site: x }))} />

      {/* Étapes */}
      <div ref={top} className="flex items-end justify-between gap-6">
        <p className="label num text-ebony/70" aria-live="polite">
          {t("Étape", "Step")} <span className="text-ebony">{pad(step + 1)}</span> / {pad(STEPS.length)} · {STEPS[step]}
        </p>
        {showPrices && room && n > 0 && (
          <p className="label num hidden text-ebony/55 sm:block">
            {n} {t("nuit", "night")}{n > 1 ? "s" : ""} · {room.court} · <span className="text-ebony">{fcfa(n * room.prix)}</span>
          </p>
        )}
      </div>
      <Progress value={(step + 1) / STEPS.length} className="mt-4" />
      <ol className="mt-4 grid grid-cols-4 gap-2">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => goto(i)}
              aria-current={i === step ? "step" : undefined}
              className={cn("label w-full text-left transition-colors duration-500", i === step ? "text-ebony" : i < step ? "text-ebony/60 hover:text-ebony" : "text-ebony/30 hover:text-ebony/60")}
            >
              <span className="num mr-2 text-brass-deep">{pad(i + 1)}</span>
              <span className="hidden sm:inline">{s}</span>
            </button>
          </li>
        ))}
      </ol>

      <div ref={panel} className="mt-14 min-h-[28rem]">
        {step === 0 && (
          <div className="space-y-12">
            <div>
              <DateRange value={range} onChange={(r) => (setRange(r), setErrors({}))} invalid={!!errors.dates} lang={lang} blocked={blocked} />
              {blocked.size > 0 && (
                <p className="mt-6 text-sm text-ebony/55">
                  {room
                    ? t(`Les jours barrés sont déjà pris pour ${room.court}.`, `Crossed-out days are already taken for ${room.court}.`)
                    : t("Les jours barrés sont complets.", "Crossed-out days are fully booked.")}
                </p>
              )}
            </div>
            {errors.dates && <SendError>{errors.dates}</SendError>}
            <Choice
              legend={t("Combien serez-vous ?", "How many guests?")}
              name="guests"
              value={guests}
              onChange={setGuests}
              options={["1", "2", "3", "4"].map((g) => ({ value: g, label: g === "4" ? t("4 et +", "4+") : g }))}
            />
            {Number(guests) > 2 && (
              <p className="max-w-[52ch] text-sm text-ebony/60">
                {t(
                  "Nos logements accueillent deux personnes. À trois ou plus, réservez deux logements : dites-le dans votre message, on s’occupe de tout.",
                  "Our rooms sleep two. For three or more, book two rooms: say so in your message and we will arrange it.",
                )}
              </p>
            )}
          </div>
        )}

        {step === 1 && (
          <fieldset>
            <legend className="label text-ebony/70">{t("Quel logement ?", "Which room?")}</legend>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {logements.map((l, i) => {
                const on = slug === l.slug
                const free = freeFor(l.slug)
                const p = l.photos[0]!
                return (
                  <label key={l.slug} className={cn("group/opt relative flex cursor-pointer gap-5 border p-3 transition-colors duration-500", on ? "border-ebony bg-paper" : "border-ebony/15 hover:border-ebony/50", !free && "cursor-not-allowed opacity-45 hover:border-ebony/15")}>
                    <input type="radio" name="logement" value={l.slug} checked={on} disabled={!free} onChange={() => (setSlug(l.slug), setErrors({}))} className="peer sr-only" />
                    <span className={cn("relative block aspect-[3/4] w-24 shrink-0 overflow-hidden bg-paper-3 sm:w-28", i % 2 && "shape-arch")}>
                      <Image src={p.src} alt="" fill sizes="120px" className="object-cover transition-transform duration-[1200ms] ease-expo group-hover/opt:scale-105" style={{ objectPosition: p.position }} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col py-1">
                      <span className="label num text-brass-deep">{pad(i + 1)}</span>
                      <span className="display mt-2 text-[2rem] leading-none">{l.court}</span>
                      <span className="label num mt-auto pt-4 text-ebony/55">
                        {l.surface} · {l.capacite} {t("pers.", "guests")}
                      </span>
                      {!free && <span className="label mt-1 text-terracotta">{t("Déjà pris à ces dates", "Taken on these dates")}</span>}
                      {showPrices && (
                        <span className="serif-text num mt-1 text-lg">
                          {n > 0 ? fcfa(n * l.prix) : fcfa(l.prix)} <span className="label text-ebony/45">{n > 0 ? `${n} ${t("nuit", "night")}${n > 1 ? "s" : ""}` : t("la nuit", "per night")}</span>
                        </span>
                      )}
                    </span>
                    <span aria-hidden className={cn("absolute right-3 top-3 grid size-7 place-items-center rounded-full border transition-colors duration-500", on ? "border-ebony bg-ebony text-paper" : "border-ebony/20")}>
                      <svg viewBox="0 0 16 16" className={cn("size-3 transition-opacity", on ? "opacity-100" : "opacity-0")} fill="none" stroke="currentColor" strokeWidth="1.5">
                        <path d="M3 8.5l3 3 7-7" />
                      </svg>
                    </span>
                    <span aria-hidden className="pointer-events-none absolute inset-0 hidden outline-2 outline-offset-2 outline-brass-deep peer-focus-visible:block peer-focus-visible:outline" />
                  </label>
                )
              })}
            </div>
            {errors.logement && <div className="mt-6"><SendError>{errors.logement}</SendError></div>}
          </fieldset>
        )}

        {step === 2 && (
          <div className="grid gap-x-10 gap-y-6 md:grid-cols-2">
            <Field id="r-nom" label={t("Nom", "Name")} name="nom" autoComplete="name" required value={who.nom} onChange={setW("nom")} error={errors.nom} />
            <Field id="r-telephone" label={t("Téléphone", "Phone")} hint={t("WhatsApp de préférence", "WhatsApp if possible")} name="telephone" type="tel" autoComplete="tel" required value={who.telephone} onChange={setW("telephone")} error={errors.telephone} />
            <Field id="r-email" label="E-mail" name="email" type="email" autoComplete="email" required value={who.email} onChange={setW("email")} error={errors.email} className="md:col-span-2" />
            <TextArea id="r-message" label="Message" hint={t("facultatif", "optional")} name="message" value={who.message} onChange={setW("message")} error={errors.message} placeholder={t("Heure d’arrivée, chauffeur depuis l’aéroport, repas…", "Arrival time, airport pickup, meals…")} className="md:col-span-2" />
          </div>
        )}

        {step === 3 && (
          <div className="grid-12 gap-y-10">
            {room && (
              <div className="relative col-span-12 aspect-[4/3] overflow-hidden bg-paper-3 md:col-span-5">
                <Image src={room.photos[0]!.src} alt={room.photos[0]!.alt} fill sizes="(min-width:768px) 36vw, 90vw" className="object-cover" style={{ objectPosition: room.photos[0]!.position }} />
              </div>
            )}
            <dl className="col-span-12 border-t border-ebony/15 md:col-span-6 md:col-start-7">
              {[
                [t("Logement", "Room"), room?.nom ?? "—", 1],
                [t("Arrivée", "Arrival"), range.from ? fmtDay(range.from, lang) : "—", 0],
                [t("Départ", "Departure"), range.to ? fmtDay(range.to, lang) : "—", 0],
                [t("Personnes", "Guests"), guests === "4" ? t("4 et +", "4+") : guests, 0],
                [t("Nom", "Name"), who.nom, 2],
                ["Contact", [who.telephone, who.email].filter(Boolean).join(" · "), 2],
              ].map(([k, v, s]) => (
                <div key={k as string} className="flex items-baseline justify-between gap-6 border-b border-ebony/15 py-4">
                  <dt className="label text-ebony/50">{k}</dt>
                  <dd className="flex items-baseline gap-4 text-right">
                    <span className="serif-text text-lg">{v}</span>
                    <button type="button" onClick={() => goto(s as number)} className="label link-line text-ebony/45 hover:text-ebony">
                      {t("Modifier", "Edit")}
                    </button>
                  </dd>
                </div>
              ))}
              {showPrices && room && n > 0 && (
                <div className="flex items-baseline justify-between gap-6 py-5">
                  <dt className="label text-ebony/50">
                    {t("Estimation", "Estimate")} · {n} {t("nuit", "night")}{n > 1 ? "s" : ""}
                  </dt>
                  <dd className="display num text-mid">{fcfa(n * room.prix)}</dd>
                </div>
              )}
            </dl>
            <div className="col-span-12 flex flex-wrap gap-2 md:col-span-6 md:col-start-7">
              <Tag tone="sage" dot>{t("Sans engagement", "No commitment")}</Tag>
              {paiement && <Tag>{paiement}</Tag>}
              {annulation && <Tag>{annulation}</Tag>}
            </div>
          </div>
        )}
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-ebony/15 pt-8">
        {step > 0 ? (
          <Button variant="link" icon="none" onClick={() => goto(step - 1)}>
            ← {t("Retour", "Back")}
          </Button>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap items-center gap-4">
          {status === "error" && <SendError>{t("L’envoi n’a pas marché. Réessayez, ou passez par WhatsApp.", "Sending did not work. Try again, or use WhatsApp.")}</SendError>}
          <Button type="submit" disabled={status === "sending"}>
            {step < 3 ? t("Continuer", "Continue") : status === "sending" ? t("Envoi…", "Sending…") : t("Envoyer la demande", "Send the request")}
          </Button>
        </div>
      </div>
    </form>
  )
}

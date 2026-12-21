"use client"

import { useState, type FormEvent } from "react"
import { Field, Honeypot, TextArea } from "@/components/kit/field"
import { Button } from "@/components/kit/button"
import { Sent, SendError } from "@/components/kit/form-status"
import { contactSchema, fieldErrors } from "@/lib/schemas"
import { wa } from "@/lib/site"
import { useContent, useLang } from "@/components/site/lang"
import { pick } from "@/lib/i18n"

const empty = { nom: "", email: "", telephone: "", message: "", site: "" }

export function ContactForm() {
  const lang = useLang()
  const t = pick(lang)
  const c = useContent()
  const [v, setV] = useState(empty)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => {
    setV((s) => ({ ...s, [k]: e.target.value }))
    if (errors[k]) setErrors(({ [k]: _, ...rest }) => rest)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const parsed = contactSchema(lang).safeParse(v)
    if (!parsed.success) {
      const f = fieldErrors(parsed.error)
      setErrors(f)
      document.getElementById(`c-${Object.keys(f)[0]}`)?.focus()
      return
    }
    setStatus("sending")
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...v, lang }) })
      if (r.status === 400) {
        const j = await r.json().catch(() => ({}))
        setErrors(j.fields ?? {})
        setStatus("idle")
        return
      }
      if (!r.ok) throw new Error(String(r.status))
      setStatus("sent")
    } catch {
      setStatus("error")
    }
  }

  if (status === "sent")
    return (
      <Sent title={<>{t("Merci, ", "Thank you, ")}<em className="display-italic text-brass-deep">{t("c’est noté.", "got it.")}</em></>}>
        <p>{t("Votre message est bien parti. Nous vous répondons sous 24 heures, souvent bien avant.", "Your message is on its way. We reply within 24 hours, often much sooner.")}</p>
        <div className="mt-8">
          <Button variant="link" onClick={() => (setV(empty), setStatus("idle"))}>
            {t("Écrire un autre message", "Write another message")}
          </Button>
        </div>
      </Sent>
    )

  return (
    <form onSubmit={submit} noValidate className="relative grid gap-x-10 gap-y-6 md:grid-cols-2" aria-label={t("Formulaire de contact", "Contact form")}>
      <Honeypot value={v.site} onChange={(x) => setV((s) => ({ ...s, site: x }))} />
      <Field id="c-nom" label={t("Nom", "Name")} name="nom" autoComplete="name" required value={v.nom} onChange={set("nom")} error={errors.nom} />
      <Field id="c-email" label="E-mail" name="email" type="email" autoComplete="email" required value={v.email} onChange={set("email")} error={errors.email} />
      <Field id="c-telephone" label={t("Téléphone", "Phone")} hint={t("facultatif", "optional")} name="telephone" type="tel" autoComplete="tel" value={v.telephone} onChange={set("telephone")} error={errors.telephone} className="md:col-span-2" />
      <TextArea id="c-message" label="Message" name="message" required value={v.message} onChange={set("message")} error={errors.message} placeholder={t("Vos dates, vos questions…", "Your dates, your questions…")} className="md:col-span-2" />
      <div className="flex flex-wrap items-center gap-6 md:col-span-2">
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? t("Envoi…", "Sending…") : t("Envoyer le message", "Send the message")}
        </Button>
        <p className="text-sm text-ebony/55">
          {t("Plus rapide :", "Faster:")}{" "}
          <a className="link-line text-ebony" href={wa(c.contact.whatsapp)} target="_blank" rel="noopener">
            WhatsApp
          </a>
        </p>
      </div>
      {status === "error" && (
        <div className="md:col-span-2">
          <SendError>{t("L’envoi n’a pas marché. Réessayez dans un instant, ou écrivez-nous sur WhatsApp.", "Sending did not work. Try again in a moment, or write to us on WhatsApp.")}</SendError>
        </div>
      )}
    </form>
  )
}

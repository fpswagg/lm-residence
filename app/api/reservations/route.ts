import { reservation } from "@/lib/mail"
import { reservationSchema, fieldErrors } from "@/lib/schemas"
import { getSite, requestStay, sendToSss, slugDe, visitorIpOf, within } from "@/lib/sss"

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const lang = body?.lang === "en" ? "en" : "fr"
  const parsed = reservationSchema(lang).safeParse(body)
  if (!parsed.success) return Response.json({ error: "invalid", fields: fieldErrors(parsed.error) }, { status: 400 })
  const v = parsed.data
  if (v.site) return Response.json({ success: true, reference: "" })

  const { logements } = await getSite()
  const nom = logements.find((l) => (l.slug || slugDe(l.nom)) === v.logement)?.nom ?? v.logement
  const ip = visitorIpOf(request)
  const mail = within(reservation(v.nom, v.email, v.telephone, nom, v.dateArrivee, v.dateDepart, String(v.nombrePersonnes), v.message || null)).catch((e) =>
    console.error("Reservation email failed:", e),
  )

  // SSS holds the nights at once; it refuses nights already taken.
  const stay = await requestStay(
    { room: nom, arrival: v.dateArrivee, departure: v.dateDepart, name: v.nom, phone: v.telephone, email: v.email, guests: v.nombrePersonnes, notes: v.message, lang },
    ip,
  )
  if (stay.ok) {
    await mail
    return Response.json({ success: true, reference: stay.reference })
  }
  if (stay.code !== "unavailable") {
    return Response.json({ error: stay.code, message: stay.message, nights: stay.nights }, { status: 409 })
  }

  // SSS booking endpoint unreachable: keep the request as a message in SSS, plus the email.
  console.error("SSS stay failed:", stay.message)
  const message = [
    "Demande de réservation",
    `Logement : ${nom}`,
    `Arrivée : ${v.dateArrivee}`,
    `Départ : ${v.dateDepart}`,
    `Personnes : ${v.nombrePersonnes}`,
    v.message ? `\nMessage : ${v.message}` : "",
  ].filter(Boolean).join("\n")
  const [sss, sent] = await Promise.allSettled([sendToSss({ name: v.nom, email: v.email, phone: v.telephone, message }, ip), mail])
  if (sss.status === "rejected") console.error("SSS contact failed:", sss.reason)
  if (sss.status === "rejected" && sent.status === "rejected") return Response.json({ error: "failed" }, { status: 500 })
  return Response.json({ success: true, reference: "" })
}

import { contact_us } from "@/lib/mail"
import { contactSchema, fieldErrors } from "@/lib/schemas"
import { sendToSss, visitorIpOf, within } from "@/lib/sss"

export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const parsed = contactSchema(body?.lang === "en" ? "en" : "fr").safeParse(body)
  if (!parsed.success) return Response.json({ error: "invalid", fields: fieldErrors(parsed.error) }, { status: 400 })
  const { nom, email, telephone, message, site } = parsed.data
  // Trap filled: act as if all is well.
  if (site) return Response.json({ success: true })

  // SSS is where requests are followed; the email stays as a second copy.
  const [sss, mail] = await Promise.allSettled([
    sendToSss({ name: nom, email, phone: telephone || undefined, message }, visitorIpOf(request)),
    within(contact_us(nom, email, telephone || null, message)),
  ])
  if (sss.status === "rejected") console.error("SSS contact failed:", sss.reason)
  if (mail.status === "rejected") console.error("Contact email failed:", mail.reason)
  if (sss.status === "rejected" && mail.status === "rejected") return Response.json({ error: "Failed to process contact" }, { status: 500 })
  return Response.json({ success: true })
}

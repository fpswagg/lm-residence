import { getSite, getStays, slugDe } from "@/lib/sss"

export const dynamic = "force-dynamic"

/** Nights already taken, per room slug: the booking calendar blocks them. */
export async function GET() {
  const [{ logements }, stays] = await Promise.all([getSite(), getStays()])
  const bySlug: Record<string, string[]> = {}
  for (const l of logements) {
    const r = stays.rooms.find((x) => x.name.trim().toLowerCase() === l.nom.trim().toLowerCase())
    bySlug[l.slug || slugDe(l.nom)] = r?.full ?? []
  }
  return Response.json({ today: stays.today, rooms: bySlug }, { headers: { "Cache-Control": "no-store" } })
}

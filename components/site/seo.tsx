import type { Content } from "@/lib/content"
import { lp } from "@/lib/i18n"
import { absolute } from "@/lib/seo"
import { site } from "@/lib/site"

/** Données structurées pour Google (schema.org). */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
}

const address = (c: Content) => ({
  "@type": "PostalAddress",
  streetAddress: c.contact.address.replace(/,?\s*Yaound[ée].*$/i, "") || "Hippodrome",
  addressLocality: site.city,
  addressCountry: site.country,
})

export function businessSchema(c: Content) {
  const en = c.lang === "en"
  return {
    "@context": "https://schema.org",
    "@type": ["LodgingBusiness", "Hotel"],
    "@id": `${site.url}/#residence`,
    name: site.name,
    alternateName: site.longName,
    url: absolute(lp(c.lang, "/")),
    description: c.seo.description,
    inLanguage: en ? "en" : "fr",
    telephone: c.contact.phone,
    email: c.contact.email || undefined,
    address: address(c),
    image: c.logements.flatMap((l) => l.photos.slice(0, 1)).map((p) => absolute(p.src)),
    logo: absolute("/logo.png"),
    priceRange: c.minPrice ? `${c.minPrice} - ${Math.max(...c.logements.map((l) => l.prix))} XAF` : undefined,
    currenciesAccepted: "XAF",
    checkinTime: "14:00",
    checkoutTime: "11:00",
    petsAllowed: false,
    numberOfRooms: c.logements.length,
    amenityFeature: c.inclus.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
    sameAs: [c.contact.facebook, c.contact.instagram, c.contact.twitter].filter(Boolean),
    containsPlace: c.logements.map((l) => roomSchema(c, l, false)),
    makesOffer: c.logements.map((l) => offer(c, l)),
  }
}

function offer(c: Content, l: Content["logements"][number]) {
  return {
    "@type": "Offer",
    name: l.nom,
    url: absolute(lp(c.lang, `/logements/${l.slug}`)),
    price: l.prix,
    priceCurrency: "XAF",
    priceSpecification: { "@type": "UnitPriceSpecification", price: l.prix, priceCurrency: "XAF", unitText: c.lang === "en" ? "night" : "nuit", unitCode: "DAY" },
    availability: "https://schema.org/InStock",
  }
}

export function roomSchema(c: Content, l: Content["logements"][number], top = true) {
  const surface = parseInt(l.surface)
  return {
    ...(top ? { "@context": "https://schema.org" } : {}),
    "@type": l.type === "chambre" ? "HotelRoom" : "Suite",
    "@id": `${site.url}/logements/${l.slug}#room`,
    name: l.nom,
    description: l.description,
    url: absolute(lp(c.lang, `/logements/${l.slug}`)),
    image: l.photos.slice(0, 4).map((p) => absolute(p.src)),
    ...(Number.isFinite(surface) ? { floorSize: { "@type": "QuantitativeValue", value: surface, unitCode: "MTK" } } : {}),
    occupancy: { "@type": "QuantitativeValue", maxValue: l.capacite },
    amenityFeature: l.equipements.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
    ...(top ? { containedInPlace: { "@id": `${site.url}/#residence`, "@type": "LodgingBusiness", name: site.name, address: address(c), telephone: c.contact.phone } } : {}),
    offers: offer(c, l),
  }
}

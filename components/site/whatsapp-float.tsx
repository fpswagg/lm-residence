"use client"

import { useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { WhatsAppIcon } from "./icons"
import { wa } from "@/lib/site"
import { useContent, useT } from "./lang"
import { cn } from "@/lib/utils"

/** Bouton WhatsApp flottant (numéro de la boutique SSS): toujours là, se retire près du pied de page. */
export function WhatsAppFloat() {
  const [show, setShow] = useState(false)
  const pathname = usePathname()
  const c = useContent()
  const t = useT()
  useEffect(() => {
    // Phones: it steps aside while you scroll down through text, and comes back when you stop
    // or scroll up, so it never sits on top of what you are reading.
    const phone = matchMedia("(max-width: 767px)")
    let lastY = window.scrollY
    let rest: ReturnType<typeof setTimeout> | undefined
    const nearEnd = () => {
      const footer = document.querySelector("footer")
      return footer ? footer.getBoundingClientRect().top < window.innerHeight * 0.9 : false
    }
    const check = () => {
      const y = window.scrollY
      const down = y > lastY + 4
      if (Math.abs(y - lastY) > 4) lastY = y
      if (nearEnd()) return setShow(false)
      if (phone.matches && down && y > 80) {
        setShow(false)
        clearTimeout(rest)
        rest = setTimeout(() => setShow(!nearEnd()), 900)
        return
      }
      setShow(true)
    }
    check()
    window.addEventListener("scroll", check, { passive: true })
    return () => {
      clearTimeout(rest)
      window.removeEventListener("scroll", check)
    }
  }, [pathname])
  return (
    <a
      href={wa(c.contact.whatsapp, t("Bonjour, je souhaite des informations sur L.M. Résidence.", "Hello, I would like some information about L.M. Résidence."))}
      target="_blank"
      rel="noopener"
      aria-label={t("Écrire sur WhatsApp", "Message us on WhatsApp")}
      tabIndex={show ? 0 : -1}
      className={cn(
        "fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-[60] flex size-12 sm:size-14 lg:size-12 items-center justify-center rounded-full bg-sage-deep text-paper shadow-[0_10px_30px_-10px_rgb(21_17_13/0.5)] transition-[transform,opacity,background-color] duration-700 ease-expo hover:bg-ebony sm:bottom-8 sm:right-8 lg:bottom-6 lg:right-[max(1rem,calc((var(--gutter)-3rem)/2))]",
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <WhatsAppIcon className="size-6" />
    </a>
  )
}

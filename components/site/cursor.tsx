"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { finePointer, loadMotion, motionNow, reducedMotion } from "@/components/motion/gsap"

/**
 * Curseur (souris seulement): un point qui suit, une pastille qui grossit avec un mot sur les
 * éléments [data-cursor="Voir"]. Le curseur natif reste là: celui-ci ne fait que l'accompagner.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  const halo = useRef<HTMLDivElement>(null)
  const text = useRef<HTMLSpanElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    if (!finePointer() || reducedMotion()) return
    let alive = true
    let off = () => {}
    void loadMotion().then(({ gsap }) => {
      if (alive) off = setup(gsap)
    })
    return () => {
      alive = false
      off()
    }
  }, [])

  function setup(gsap: typeof import("gsap").gsap) {
    const d = dot.current!
    const r = ring.current!
    const h = halo.current!
    gsap.set([d, r, h], { xPercent: -50, yPercent: -50, x: -100, y: -100 })
    const dx = gsap.quickTo(d, "x", { duration: 0.18, ease: "power3" })
    const dy = gsap.quickTo(d, "y", { duration: 0.18, ease: "power3" })
    const rx = gsap.quickTo(r, "x", { duration: 0.6, ease: "power3" })
    const ry = gsap.quickTo(r, "y", { duration: 0.6, ease: "power3" })
    const hx = gsap.quickTo(h, "x", { duration: 0.35, ease: "power3" })
    const hy = gsap.quickTo(h, "y", { duration: 0.35, ease: "power3" })
    let current: string | null = null

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      dx(e.clientX)
      dy(e.clientY)
      rx(e.clientX)
      ry(e.clientY)
      hx(e.clientX)
      hy(e.clientY)
      const target = e.target as Element | null
      const t = target?.closest?.("[data-cursor]")
      const isLink = !t && !!target?.closest?.("a,button,[role=button],label,select")
      const key = t ? `l:${t.getAttribute("data-cursor")}` : isLink ? "link" : null
      if (key === current) return
      current = key
      if (t) {
        text.current!.textContent = t.getAttribute("data-cursor")
        gsap.to(r, { scale: 1, opacity: 1, duration: 0.5 })
        gsap.to(h, { scale: 0.4, opacity: 0, duration: 0.3 })
        gsap.to(d, { scale: 0, duration: 0.3 })
      } else if (key === "link") {
        // An open ring around the link: the arrow or word under it stays visible.
        gsap.to(r, { scale: 0, opacity: 0, duration: 0.3 })
        gsap.to(h, { scale: 1, opacity: 1, duration: 0.4 })
        gsap.to(d, { scale: 0.6, duration: 0.3 })
      } else {
        gsap.to(r, { scale: 0, opacity: 0, duration: 0.4 })
        gsap.to(h, { scale: 0.4, opacity: 0, duration: 0.3 })
        gsap.to(d, { scale: 1, duration: 0.3 })
      }
      if (!t) text.current!.textContent = ""
    }
    const leave = () => gsap.to([d, r, h], { opacity: 0, duration: 0.3 })
    const enter = () => gsap.to(d, { opacity: 1, duration: 0.3 })
    window.addEventListener("pointermove", move, { passive: true })
    document.documentElement.addEventListener("pointerleave", leave)
    document.documentElement.addEventListener("pointerenter", enter)
    return () => {
      window.removeEventListener("pointermove", move)
      document.documentElement.removeEventListener("pointerleave", leave)
      document.documentElement.removeEventListener("pointerenter", enter)
    }
  }

  // Après un changement de page, l'élément survolé a disparu.
  useEffect(() => {
    const m = motionNow()
    if (ring.current) m?.gsap.to(ring.current, { scale: 0, opacity: 0, duration: 0.3 })
    if (halo.current) m?.gsap.to(halo.current, { scale: 0.4, opacity: 0, duration: 0.3 })
  }, [pathname])

  return (
    <div className="cursor" aria-hidden>
      <div
        ref={dot}
        className="pointer-events-none fixed left-0 top-0 z-[95] size-2 rounded-full bg-brass-deep shadow-[0_0_0_1.5px_rgb(243_237_227/0.8)]"
      />
      <div
        ref={halo}
        className="pointer-events-none fixed left-0 top-0 z-[95] size-11 rounded-full border border-brass opacity-0"
        style={{ transform: "scale(0.4)" }}
      />
      <div
        ref={ring}
        className="pointer-events-none fixed left-0 top-0 z-[95] flex size-24 items-center justify-center rounded-full bg-brass text-ebony opacity-0"
        style={{ transform: "scale(0)" }}
      >
        <span ref={text} className="label" />
      </div>
    </div>
  )
}

"use client"

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react"
import type Lenis from "lenis"
import { usePathname } from "next/navigation"
import { loadMotion, motionNow, reducedMotion } from "./gsap"

/* Lenis lives in a small store, not in a context: a context value changing after load would
 * reach every Suspense boundary still waiting to hydrate (components/site/defer.tsx), and React
 * would drop their server HTML. Only the components that read it re-render. */
let current: Lenis | null = null
const subs = new Set<() => void>()
function setLenis(l: Lenis | null) {
  current = l
  subs.forEach((f) => f())
}
const subscribe = (f: () => void) => (subs.add(f), () => void subs.delete(f))
/** Lenis now (for event handlers and effects). */
export const getLenis = () => current
export const useLenis = () => useSyncExternalStore(subscribe, getLenis, () => null)

/** Défilement lissé (Lenis) branché sur le ticker GSAP et ScrollTrigger. Coupé si l'utilisateur
 *  préfère moins d'animations ou sur un appareil faible. */
export function MotionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const first = useRef(true)

  useEffect(() => {
    const weak = (navigator.hardwareConcurrency ?? 8) <= 2
    // Touch screens scroll natively: smoothing there only costs battery and time.
    if (reducedMotion() || weak || matchMedia("(pointer: coarse)").matches) return
    // Loaded after the page, with GSAP: smoothing is a comfort, not part of the first paint.
    let off = () => {}
    let alive = true
    void Promise.all([import("lenis"), loadMotion()]).then(([{ default: L }, { gsap, ScrollTrigger }]) => {
      if (!alive) return
      const l = new L({ duration: 1.15, easing: (t) => 1 - Math.pow(1 - t, 4), touchMultiplier: 1.4 })
      l.on("scroll", ScrollTrigger.update)
      const tick = (time: number) => l.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
      setLenis(l)
      ;(window as unknown as { lenis?: Lenis }).lenis = l
      off = () => {
        gsap.ticker.remove(tick)
        l.destroy()
        setLenis(null)
      }
    })
    return () => {
      alive = false
      off()
    }
  }, [])

  // Nouvelle page: en haut, et ScrollTrigger recalcule quand les images ont pris leur place.
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const hash = window.location.hash
    const lenis = getLenis()
    if (!hash) {
      lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : window.scrollTo(0, 0)
    }
    const t = setTimeout(() => motionNow()?.ScrollTrigger.refresh(), 120)
    return () => clearTimeout(t)
  }, [pathname])

  useEffect(() => {
    const onLoad = () => motionNow()?.ScrollTrigger.refresh()
    window.addEventListener("load", onLoad)
    document.fonts?.ready.then(onLoad)
    return () => window.removeEventListener("load", onLoad)
  }, [])

  return children
}

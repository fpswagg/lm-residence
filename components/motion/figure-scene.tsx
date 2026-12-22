"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { useLazyGSAP, reducedMotion, phone } from "./gsap"
import { whenOpen } from "@/lib/gate"

interface Props {
  children: ReactNode
  className: string
  reveal: "scroll" | "gate" | false
  parallax: number
  cursor?: string
}

/** Figure's motion (reveal + parallax). The photo inside is rendered on the server. */
export function FigureScene({ children, className, reveal, parallax, cursor }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  useLazyGSAP(
    ({ gsap, ScrollTrigger }) => {
      if (reducedMotion()) return
      const box = ref.current!
      const img = box.querySelector("img")!
      let cancel = () => {}
      if (parallax) {
        gsap.fromTo(
          img,
          { yPercent: -parallax / 2 },
          {
            yPercent: parallax / 2,
            ease: "none",
            scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true },
          },
        )
      }
      // Phones: the opening reveal is plain CSS ([data-gate-reveal] in globals.css).
      if (reveal && !(reveal === "gate" && phone())) {
        const tl = gsap
          .timeline({ paused: true })
          .fromTo(box, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "door" })
          .fromTo(img, { scale: 1.35 }, { scale: 1, duration: 2, ease: "lm" }, 0)
        if (reveal === "gate") cancel = whenOpen(() => tl.play())
        else ScrollTrigger.create({ trigger: box, start: "top 90%", once: true, onEnter: () => tl.play() })
      }
      return () => cancel()
    },
    { scope: ref, eager: reveal === "gate" && "desktop" },
  )
  // Before GSAP (phones: first touch), put the photo where its parallax would start from this
  // scroll position, so nothing jumps when GSAP takes over.
  useEffect(() => {
    if (!parallax || reducedMotion()) return
    const box = ref.current!
    const img = box.querySelector("img")!
    if (img.style.transform) return
    const r = box.getBoundingClientRect()
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)))
    img.style.transform = `translate(0%, ${-parallax / 2 + parallax * p}%)`
  }, [parallax])
  return (
    <div ref={ref} className={className} data-cursor={cursor} data-gate-reveal={reveal === "gate" ? "" : undefined}>
      {children}
    </div>
  )
}

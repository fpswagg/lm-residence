"use client"

import { useRef, type ComponentProps } from "react"
import { useLazyGSAP, reducedMotion } from "@/components/motion/gsap"

/** Animations only: the markup inside is rendered on the server. */
export function MarqueeScene({ children, ...props }: ComponentProps<"div">) {
  const root = useRef<HTMLDivElement>(null)
  useLazyGSAP(
    ({ gsap, ScrollTrigger }) => {
      if (reducedMotion()) return
      const track = root.current!.querySelector("[data-track]")!
      const loop = gsap.to(track, { xPercent: -50, duration: 38, ease: "none", repeat: -1 })
      let dir = 1
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const v = self.getVelocity()
          if (Math.abs(v) > 30) dir = v > 0 ? 1 : -1
          const boost = Math.min(Math.abs(v) / 300, 6)
          gsap.to(loop, { timeScale: dir * (1 + boost), duration: 0.25, overwrite: true })
          gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.25 })
        },
      })
      return () => st.kill()
    },
    { scope: root },
  )

  return (
    <div ref={root} {...props}>
      {children}
    </div>
  )
}

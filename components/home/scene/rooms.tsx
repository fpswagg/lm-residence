"use client"

import { useRef, type ComponentProps } from "react"
import { useLazyGSAP, reducedMotion } from "@/components/motion/gsap"

/** Animations only: the markup inside is rendered on the server. */
export function RoomsScene({ children, ...props }: ComponentProps<"section">) {
  const root = useRef<HTMLElement>(null)
  useLazyGSAP(
    ({ gsap }) => {
      if (reducedMotion()) return
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add("(min-width: 1024px)", () => {
        const track = q("[data-rooms-track]")[0] as HTMLElement
        const distance = () => track.scrollWidth - window.innerWidth
        const scroll = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            scrub: 0.8,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })
        gsap.to(q("[data-rooms-bar]"), {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true },
        })
        for (const panel of q("[data-room]")) {
          const main = panel.querySelector("[data-room-main] img")
          const small = panel.querySelector("[data-room-small]")
          const st = { trigger: panel, containerAnimation: scroll, start: "left right", end: "right left", scrub: true }
          if (main) gsap.fromTo(main, { xPercent: -8 }, { xPercent: 8, ease: "none", scrollTrigger: st })
          if (small) gsap.fromTo(small, { xPercent: 30 }, { xPercent: -30, ease: "none", scrollTrigger: st })
          gsap.from(panel.querySelectorAll("[data-room-name] > span > span"), {
            yPercent: 105,
            duration: 1.2,
            stagger: 0.06,
            scrollTrigger: { trigger: panel, containerAnimation: scroll, start: "left 70%", once: true },
          })
        }
      })
      mm.add("(max-width: 1023px)", () => {
        for (const panel of q("[data-room]")) {
          gsap.from(panel.querySelectorAll("[data-room-name] > span > span"), {
            yPercent: 105,
            duration: 1.2,
            scrollTrigger: { trigger: panel, start: "top 75%", once: true },
          })
          const img = panel.querySelector("[data-room-main]")
          if (img) gsap.fromTo(img, { clipPath: "inset(18% 10% 0% 10%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: img, start: "top 95%", end: "top 35%", scrub: true } })
        }
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  return (
    <section ref={root} {...props}>
      {children}
    </section>
  )
}

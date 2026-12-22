"use client"

import { useRef, type ComponentProps } from "react"
import { useLazyGSAP, reducedMotion } from "@/components/motion/gsap"
import { whenOpen } from "@/lib/gate"

/** Animations only: the markup inside is rendered on the server. */
export function HeroScene({ children, ...props }: ComponentProps<"section">) {
  const root = useRef<HTMLElement>(null)

  // Entrance. Phones: plain CSS (globals.css, .hero-*), so it needs no script and the photo shows
  // at once. Larger screens: the door, with GSAP; until it runs the parts wait hidden (html.js).
  useLazyGSAP(
    ({ gsap }) => {
      const q = gsap.utils.selector(root)
      if (reducedMotion()) return
      if (matchMedia("(max-width: 767px)").matches) return

      // Entrée (à l'ouverture de la porte)
      const intro = gsap
        .timeline({ paused: true })
        // fromTo everywhere: the CSS start state (hidden) must not be read as the end state.
        .fromTo(q("[data-hero-arch]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "door" })
        .fromTo(q("[data-hero-media]"), { scale: 1.45 }, { scale: 1.12, duration: 2.2 }, 0)
        .fromTo(q("[data-hero-line]"), { yPercent: 105, y: 0 }, { yPercent: 0, y: 0, duration: 1.4, stagger: 0.12 }, 0.35)
        .fromTo(q("[data-hero-fade]"), { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 1, stagger: 0.08 }, 0.9)
      const cancel = whenOpen(() => intro.play())

      return () => cancel()
    },
    { scope: root, eager: "desktop" },
  )

  // Scroll: installed once the page is ready (it measures and pins, which is heavy at load).
  useLazyGSAP(
    ({ gsap }) => {
      if (reducedMotion()) return
      const q = gsap.utils.selector(root)
      // Scroll: l'arche remplit l'écran.
      const mm = gsap.matchMedia()
      mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (ctx) => {
        const desktop = ctx.conditions?.desktop
        gsap
          .timeline({
            scrollTrigger: { trigger: root.current, start: "top top", end: "+=110%", scrub: 0.6, pin: true, anticipatePin: 1 },
            defaults: { ease: "none" },
          })
          .to(q("[data-hero-arch]"), { width: "100vw", height: "100svh", top: 0, borderRadius: 0, duration: 1 }, 0)
          .fromTo(q("[data-hero-media]"), { scale: 1.12 }, { scale: 1, duration: 1, immediateRender: false }, 0)
          .to(q("[data-hero-l1]"), { xPercent: desktop ? -38 : -20, opacity: 0, duration: 0.7 }, 0)
          .to(q("[data-hero-l2]"), { xPercent: desktop ? 38 : 20, opacity: 0, duration: 0.7 }, 0)
          // The bottom row fades as a whole: its parts have their own entrance tween, which would
          // bring them back if the visitor scrolls before it ends.
          .fromTo(q("[data-hero-bottom]"), { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -20, duration: 0.4, immediateRender: false }, 0)
          .fromTo(q("[data-hero-caption]"), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35 }, 0.65)
      })
      return () => mm.revert()
    },
    { scope: root, gesture: true },
  )

  return (
    <section ref={root} {...props}>
      {children}
    </section>
  )
}

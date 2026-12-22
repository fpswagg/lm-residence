"use client"

import { useRef, type ComponentProps } from "react"
import { useLazyGSAP, reducedMotion } from "@/components/motion/gsap"

// Matin → midi → soir → nuit
const SKY = ["#F3EDE3", "#E9DFC9", "#C99A63", "#15110D"]
const INK = ["#15110D", "#15110D", "#15110D", "#F3EDE3"]

/** Animations only: the markup inside is rendered on the server. */
export function JourneeScene({ children, ...props }: ComponentProps<"section">) {
  const root = useRef<HTMLElement>(null)
  useLazyGSAP(
    ({ gsap }) => {
      if (reducedMotion()) return
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add("(min-width: 768px)", () => {
        const steps = q("[data-step]")
        const imgs = q("[data-step-img]")
        const n = steps.length
        gsap.set(steps.slice(1), { autoAlpha: 0 })
        gsap.set(imgs.slice(1), { clipPath: "inset(100% 0% 0% 0%)" })
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${n * 90}%`,
            scrub: 0.7,
            pin: true,
            anticipatePin: 1,
            onUpdate: (st) => {
              root.current!.dataset.theme = st.progress > 0.78 ? "dark" : "light"
            },
            onLeaveBack: () => (root.current!.dataset.theme = "light"),
          },
        })
        for (let i = 1; i < n; i++) {
          const at = i - 0.5
          // The sky only changes between two hours, so each hour is read on a steady colour, and
          // the old hour is gone before the new one comes in (never two at once).
          tl.to(root.current, { backgroundColor: SKY[i], color: INK[i], duration: 0.5 }, at - 0.25)
            .to(steps[i - 1], { autoAlpha: 0, y: -40, duration: 0.3 }, at - 0.35)
            .fromTo(steps[i], { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.3 }, at + 0.05)
            .to(imgs[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6, ease: "power2.inOut" }, at)
            .fromTo(imgs[i].querySelector("img"), { scale: 1.3 }, { scale: 1.05, duration: 0.8 }, at)
        }
        // Le disque suit un arc; il devient lune pour la nuit.
        tl.fromTo(q("[data-orb]"), { rotate: -70 }, { rotate: 70, duration: n - 1 }, 0)
          .to(q("[data-orb-fill]"), { backgroundColor: "#F3EDE3", boxShadow: "inset -0.9rem -0.4rem 0 0 #15110D", duration: 0.4 }, n - 1.6)
          .fromTo(q("[data-clock]"), { scaleX: 0 }, { scaleX: 1, duration: n - 1 }, 0)
          .to({}, { duration: 0.3 })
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

"use client"

import { useRef, type CSSProperties, type ElementType, type ReactNode } from "react"
import { useLazyGSAP, reducedMotion } from "./gsap"
import { whenOpen } from "@/lib/gate"

interface Props {
  as?: ElementType
  children: ReactNode
  className?: string
  /** "gate": à l'ouverture de la page (hero); "scroll": quand le texte entre à l'écran. */
  on?: "gate" | "scroll"
  /** lines: lignes qui montent derrière un masque; words: mots qui apparaissent un à un. */
  by?: "lines" | "words"
  delay?: number
  stagger?: number
  id?: string
}

/** Titre ou paragraphe révélé ligne par ligne. Sans JS ou avec moins d'animations: texte visible. */
export function SplitReveal({ as: Tag = "div", children, className, on = "scroll", by = "lines", delay = 0, stagger, id }: Props) {
  const ref = useRef<HTMLElement>(null)
  useLazyGSAP(
    ({ gsap, SplitText }) => {
      if (reducedMotion()) return
      const el = ref.current!
      let played = false
      let cancel = () => {}
      // Phones: one soft rise for the whole block, no line splitting (it costs a lot of layout work there).
      // At page opening it is plain CSS ([data-gate-rise] in globals.css): nothing to wait for.
      if (matchMedia("(max-width: 767px)").matches) {
        if (on === "gate") return
        const vars: gsap.TweenVars = { opacity: 0, y: 24, duration: 1, delay }
        gsap.from(el, { ...vars, scrollTrigger: { trigger: el, start: "top 90%", once: true } })
        return
      }
      const split = SplitText.create(el, {
        type: by === "lines" ? "lines" : "words,lines",
        mask: by === "lines" ? "lines" : undefined,
        linesClass: "line-mask-line",
        autoSplit: true,
        // Lines and words keep whole words: screen readers read the text as is, no extra label.
        aria: "none",
        onSplit(self) {
          const targets = by === "lines" ? self.lines : self.words
          const vars: gsap.TweenVars =
            by === "lines"
              ? { yPercent: 110, duration: 1.3, stagger: stagger ?? 0.09, delay }
              : { opacity: 0.12, duration: 0.6, stagger: stagger ?? 0.035, ease: "none", delay }
          if (played) return
          // Once the lines are in, the masks go: they would keep cutting the tails of Q, p, g…
          const done = () => {
            played = true
            if (by === "lines") self.revert()
          }
          if (on === "gate") {
            const tw = gsap.from(targets, { ...vars, paused: true, onComplete: done })
            cancel = whenOpen(() => tw.play())
            return tw
          }
          return gsap.from(targets, {
            ...vars,
            ...(by === "words"
              ? { scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true } }
              : { scrollTrigger: { trigger: el, start: "top 88%", once: true }, onComplete: done }),
          })
        },
      })
      return () => {
        cancel()
        split.revert()
      }
    },
    { scope: ref, eager: on === "gate" && "desktop" },
  )
  return (
    <Tag
      ref={ref}
      className={className}
      id={id}
      data-gate-rise={on === "gate" ? "" : undefined}
      style={on === "gate" && delay ? ({ "--gate-delay": `${delay}s` } as CSSProperties) : undefined}
    >
      {children}
    </Tag>
  )
}

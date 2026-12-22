"use client"

import { lazy, Suspense, useId, useState, type ReactNode } from "react"

/*
 * Hydrate later. The server HTML inside shows at once, as usual; React only hydrates it when it
 * nears the screen, or as soon as it is touched or focused (the event is replayed after). During
 * hydration a lazy component that has not resolved leaves its server HTML untouched, which is
 * what this relies on. On the server, and on client-side page changes, it resolves synchronously:
 * same HTML, no fallback, no flash.
 */
type Mod = { default: (p: { id: string; children: ReactNode }) => ReactNode }

function Inner({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div data-defer={id} className="contents">
      {children}
    </div>
  )
}

// A thenable that calls back at once: React.lazy reads it as resolved, without suspending.
const now = { then: (ok: (m: Mod) => void) => ok({ default: Inner }) } as unknown as PromiseLike<Mod>

function gate(id: string): PromiseLike<Mod> {
  if (typeof window === "undefined") return now
  const el = document.querySelector<HTMLElement>(`[data-defer="${CSS.escape(id)}"]`)
  // Not in the page yet: a client-side render, nothing to wait for.
  if (!el) return now
  return new Promise<Mod>((resolve) => {
    const box = (el.firstElementChild as HTMLElement | null) ?? el
    const evs = ["pointerdown", "focusin", "keydown"] as const
    const go = () => {
      io.disconnect()
      evs.forEach((e) => el.removeEventListener(e, go, true))
      resolve({ default: Inner })
    }
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && go(), { rootMargin: "50% 0px" })
    io.observe(box)
    evs.forEach((e) => el.addEventListener(e, go, { capture: true, passive: true }))
  })
}

export function Defer({ children }: { children: ReactNode }) {
  const id = useId()
  const [Lazy] = useState(() => lazy(() => gate(id) as Promise<Mod>))
  return (
    <Suspense fallback={null}>
      <Lazy id={id}>{children}</Lazy>
    </Suspense>
  )
}

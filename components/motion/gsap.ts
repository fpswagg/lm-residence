"use client"

import { useEffect, useLayoutEffect } from "react"
import type React from "react"

/* Point d'entrée léger des animations: GSAP (./gsap-core) n'est pas dans le JS de départ. Il se
 * charge juste après la page (ou au premier geste) et chaque animation s'installe ensuite. */
type Core = typeof import("./gsap-core")
export type { Core as Motion }
let core: Core | null = null
let loading: Promise<Core> | null = null
export const loadMotion = () =>
  (loading ??= import("./gsap-core").then(
    (m) => (core = m),
    (e) => {
      // No animations at all: show whatever was waiting hidden for them (html.nomotion).
      document.documentElement.classList.add("nomotion")
      throw e
    },
  ))
/** Le module s'il est déjà là (sinon null: pas d'animation pour ce geste-là). */
export const motionNow = () => core
/** Pour un geste: le module s'il est là, sinon lance son chargement et rend null. */
export const motionOrLoad = () => {
  if (!core) void loadMotion().catch(() => {})
  return core
}

import { phone } from "./env"
export { reducedMotion, finePointer, phone } from "./env"

// Layout effect, like useGSAP: the cleanup must undo pins (which wrap nodes) before React
// removes the DOM on a page change.
const useIsoLayoutEffect = typeof document !== "undefined" ? useLayoutEffect : useEffect

/* ---------- Mise en place différée ----------
 * Les animations de scroll ne servent pas au premier affichage. Chacune s'installe quand sa
 * section approche de l'écran, après le chargement, une par une pendant les temps morts du
 * navigateur. « gesture »: seulement au premier geste (le pin du hero, inutile tant qu'on ne
 * défile pas). Tout ce qui est en attente et proche de l'écran passe au premier geste. */
type Job = () => void
const queue: Job[] = []
const waiting: Job[] = []
let loaded = false
let gestured = false
let dirty = false
let scheduled = false
const idle = (fn: (d?: IdleDeadline) => void) =>
  "requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 800 }) : setTimeout(fn, 32)

function pump(deadline?: IdleDeadline, all = false) {
  scheduled = false
  if (!core) {
    // Jobs run against the loaded module, so the final refresh sees all of them.
    void loadMotion().then(() => (all ? pump(undefined, true) : schedule()), () => {})
    return
  }
  const until = performance.now() + 10
  while (queue.length && (all || (deadline ? deadline.timeRemaining() > 4 : performance.now() < until))) {
    queue.shift()!()
    dirty = true
  }
  if (queue.length) schedule()
  else if (dirty) {
    dirty = false
    core?.ScrollTrigger.refresh()
  }
}
function schedule() {
  if (scheduled || !loaded) return
  scheduled = true
  idle(pump)
}

let booted = false
function boot() {
  if (booted) return
  booted = true
  const evs = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const
  const onGesture = () => {
    evs.forEach((e) => removeEventListener(e, onGesture))
    gestured = true
    loaded = true
    queue.push(...waiting.splice(0))
    pump(undefined, true)
  }
  evs.forEach((e) => addEventListener(e, onGesture, { passive: true }))
  // Phones: nothing on screen waits for GSAP (entrances are CSS) and every scroll animation
  // starts with a touch, so GSAP comes at the first gesture only, never during the load.
  if (phone()) return
  const ready = () =>
    setTimeout(() => {
      loaded = true
      void loadMotion()
      schedule()
    }, 300)
  if (document.readyState === "complete") ready()
  else addEventListener("load", ready, { once: true })
}

let io: IntersectionObserver | undefined
const jobsOf = new WeakMap<Element, Job[]>()
function observe(el: Element, job: Job) {
  io ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        io!.unobserve(e.target)
        queue.push(...(jobsOf.get(e.target) ?? []))
        jobsOf.delete(e.target)
        if (gestured) pump(undefined, true)
        else schedule()
      }
    },
    { rootMargin: "0px 0px 75% 0px" },
  )
  jobsOf.set(el, [...(jobsOf.get(el) ?? []), job])
  io.observe(el)
}
function forget(el: Element | null | undefined, job: Job) {
  for (const list of [queue, waiting]) {
    const i = list.indexOf(job)
    if (i >= 0) list.splice(i, 1)
  }
  const js = el && jobsOf.get(el)
  if (js) {
    const left = js.filter((j) => j !== job)
    if (left.length) jobsOf.set(el, left)
    else {
      jobsOf.delete(el)
      io?.unobserve(el)
    }
  }
}

/** Composant animé seulement aux gestes: GSAP se charge après la page, comme les autres. */
export function useMotionSoon() {
  useEffect(() => boot(), [])
}

/** Comme useGSAP, mais installé quand la section approche de l'écran (eager: tout de suite,
 *  "desktop": tout de suite sauf sur téléphone; gesture: au premier geste de l'utilisateur). */
export function useLazyGSAP(
  callback: (m: Core) => void | (() => void),
  { scope, eager = false, gesture = false }: { scope: React.RefObject<Element | null>; eager?: boolean | "desktop"; gesture?: boolean },
) {
  useIsoLayoutEffect(
    () => {
      const el = scope.current
      let ctx: gsap.Context | undefined
      let alive = true
      const run = (m: Core) => {
        if (alive) ctx = m.gsap.context(() => callback(m), el ?? undefined)
      }
      const job = () => (core ? run(core) : void loadMotion().then(run))
      boot()
      if (eager === true || (eager === "desktop" && !phone())) job()
      else if (gesture && !gestured) waiting.push(job)
      else if (el) observe(el, job)
      else {
        queue.push(job)
        schedule()
      }
      return () => {
        alive = false
        forget(el, job)
        ctx?.revert()
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )
}

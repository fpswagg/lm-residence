"use client"

/* GSAP et ses plugins. Importé directement par les pages à interactions (fiche logement,
 * réservation…); partout ailleurs, chargé plus tard via ./gsap (loadMotion, useLazyGSAP). */

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { SplitText } from "gsap/SplitText"
import { CustomEase } from "gsap/CustomEase"
import { Draggable } from "gsap/Draggable"
import { InertiaPlugin } from "gsap/InertiaPlugin"
import { Flip } from "gsap/Flip"
import { useGSAP } from "@gsap/react"

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, Draggable, InertiaPlugin, Flip, useGSAP)
  // Courbes maison: "lm" = sortie longue et douce, "door" = ouverture de porte (lente, puis franche).
  CustomEase.create("lm", "0.16, 1, 0.3, 1")
  CustomEase.create("door", "0.76, 0, 0.24, 1")
  gsap.defaults({ ease: "lm", duration: 1.2 })
  ScrollTrigger.config({ ignoreMobileResize: true })
}

export { reducedMotion, finePointer } from "./env"

export { gsap, ScrollTrigger, SplitText, Draggable, InertiaPlugin, Flip, useGSAP }


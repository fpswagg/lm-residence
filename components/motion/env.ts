export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** Téléphone: les entrées de page y sont en CSS (globals.css), sans attendre GSAP. */
export const phone = () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches

/** Pointeur fin (souris): curseur, aimant, survols riches. */
export const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches

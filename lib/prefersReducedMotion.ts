/** Whether the visitor asked the system for less motion. Browser only: call it from effects and handlers. */
export function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Contract for the per-species vector flower heads rendered by `svg.tsx`.
 *
 * Each head draws itself in local coordinates with the bloom centered at
 * (0, 0); the parent group applies the scene placement transform
 * (translate / tilt / scale / horizontal flip). Heads own their internal
 * bloom choreography — unfurl, spiral draw-on, bud pops — gated by `bloom`.
 */

import type { ColorRamp } from '../color'

export interface FlowerHeadProps {
  /**
   * 5-step shading ramp derived from the user-selected petal color:
   *   o = outline (deepest), d = shadow, m = base, l = lit, h = highlight.
   * Use `ramp.*` for every petal surface so the color override keeps working.
   */
  ramp: ColorRamp
  /**
   * Unique per-instance id prefix. MUST prefix every `<defs>` id
   * (gradients, clipPaths) — several heads of the same species share an SVG.
   */
  gid: string
  /**
   * true  → play the growth choreography (recipient view).
   * false → render the final state, fully static (editor, reduced motion).
   */
  bloom: boolean
  /** Seconds until this head starts blooming — bouquet center-out stagger. */
  delay: number
}

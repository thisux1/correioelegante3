/**
 * Carnation (cravo) flower-head sprite for the procedural bouquet.
 *
 * Hand-crafted pixel art: a broad frilled fan with a serrated zigzag
 * crown — 'o' peaks separated by 'd' valley shadows — tapering into a
 * pointed base. Short 'd' streaks suggest folded frills, 'l' pools on the
 * lit left flank, 'd' deepens on the shadowed right edge. The bloom sits
 * in a green calyx cup.
 *
 * Char map:
 *   ramp chars (recolor via the petal ramp): o = outline, d = shadow,
 *     m = base, l = lit, h = highlight — petal cells only.
 *   fixed greens (never recolor): g / G = calyx cup.
 *   '.' is transparent.
 */
export const SPRITE: readonly string[] = [
  '.o...o...o...o.',
  '..lodmoodmood..',
  'ommlmmmdmmmdmmo',
  'ommmllmmmdmmmmo',
  'omlllmdmmmdmddo',
  '.omllmmdmdmmdo.',
  '.omlmmmdmdmddo.',
  '..omlmmmdmmdo..',
  '..ommmmdmmddo..',
  '...ooommmddo...',
  '.....ooooo.....',
  '.....ggGGgg....',
  '......gggg.....',
]

/** Base petal hex — the o/d/m/l/h ramp derives from this. */
export const PETAL = '#e75480'

/** Non-recolorable chars: calyx greens. */
export const FIXED: Record<string, string> = {
  g: '#3e8a4e',
  G: '#2c5e38',
}

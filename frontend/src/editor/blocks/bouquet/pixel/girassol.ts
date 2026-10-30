/**
 * Pixel-art sunflower (girassol) head for the bouquet block.
 *
 * String-art sprite — one char per pixel, '.' is transparent. Ramp chars
 * `o d m l h` are recolorable (see `color.ts` / `flowerPalette`); every other
 * letter must have an entry in `FIXED`.
 *
 * Composition:
 *   - 8 fat petals separated by transparent gaps — big clean masses so the
 *     ring reads at bouquet scale, `o` tips marking the outer edge;
 *   - dominant seed disk (~60% of the head): solid `c` body, `e` lit arc
 *     top-left, `k` shadow arc + eye cluster bottom-right, a few `w`
 *     lit-seed accents;
 *   - `l` on the lit petals, `d` where petals tuck behind the disk;
 *   - `g`/`G` calyx row at the bottom where the stem attaches.
 *
 * Rendered mirrored per-flower (`flipX`) — asymmetric disk accents are
 * intentional so flipped copies read as different blossoms.
 */
export const SPRITE: readonly string[] = [
  '......ooo......',
  '...ol.llm.oo...',
  '...ml.lmm.mm...',
  '...mmeedd.md...',
  '....eeecccm....',
  '....eeccccc....',
  'olmceckkkcccmmo',
  'olmdccwkwckkmmo',
  'ommdcwcwcckkmmo',
  '....ccccckkk...',
  '....dccckkk....',
  '...mm.cdd.mm...',
  '...mm.mmm.mm...',
  '...oo.mmm.oo...',
  '......gGg......',
]

/** Base petal color — derives the o/d/m/l/h shading ramp. */
export const PETAL = '#f6a90c'

/** Non-recolorable chars: seed-disk browns + calyx greens. */
export const FIXED: Record<string, string> = {
  c: '#5d3a1a',
  e: '#7d4e24',
  k: '#3a2410',
  w: '#a06a2c',
  g: '#3e8a4e',
  G: '#2c5e38',
}

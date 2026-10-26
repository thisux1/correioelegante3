/**
 * Face-on rose head — 15x14 pixel sprite for the bouquet block.
 *
 * Char legend:
 *   ramp chars (recolor per-flower via rampFromHex):
 *     o = outline (deepest)   d = shadow   m = base
 *     l = lit                 h = specular highlight
 *   fixed chars (never recolor):
 *     g/G = calyx greens
 *   '.' = transparent
 *
 * Broad octagonal bloom so the silhouette reads at bouquet scale. A 'd'
 * G-shaped curl winds into the 'o' eye slightly left of center — a single
 * open spiral that stays legible when the sprite is mirrored per-flower.
 * Light pools upper-left; a thin 'd' rim sinks bottom-right. Two calyx
 * rows anchor the head where the stem meets the bloom.
 */
export const SPRITE: readonly string[] = [
  '.....ooooo.....',
  '...olllllmoo...',
  '..ollllllmmdo..',
  '.ollllmmmmmmdo.',
  '.ollldddmmmmdo.',
  'ommmdldddmmmmdo',
  'ommmdmomdmmmdmo',
  '.ommmddddmmmmd.',
  '.ommmmmmmmmmdo.',
  '..ommmmmmmmdo..',
  '...ommmmdddo...',
  '....ooooooo....',
  '.....gGGGg.....',
  '......ggg......',
]

/** Base petal hex used to derive the o/d/m/l/h ramp. */
export const PETAL = '#e11d48'

/** Non-recolorable chars: calyx greens matching GREEN.leaf / GREEN.leafDark. */
export const FIXED: Record<string, string> = {
  g: '#3e8a4e',
  G: '#2c5e38',
}

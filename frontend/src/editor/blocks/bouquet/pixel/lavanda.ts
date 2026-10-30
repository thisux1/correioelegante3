/**
 * Lavender spike — vertical raceme for the bouquet `lavanda` species.
 *
 * A dense cone of buds tapering to a pointed tip over a thin `g` stem.
 * 'd' bands separate the bud rows, 'l' pools on the lit left flank, 'o'
 * marks the silhouette edges — the whole spike recolors through the
 * o/d/m/l/h ramp.
 *
 * '.' is transparent. Chars outside the ramp map via `FIXED`.
 */
export const SPRITE: readonly string[] = [
  '.....o.....',
  '....llo....',
  '...llmmo...',
  '...ddddo...',
  '..lllmmmo..',
  '..ddddddo..',
  '..ollmmmo..',
  '..oddddmo..',
  '...ollmo...',
  '...odddo...',
  '....omo....',
  '.....g.....',
  '....gg.....',
  '.....g.....',
  '.....gG....',
]

export const PETAL = '#9d6bd8'

export const FIXED: Record<string, string> = {
  g: '#3e8a4e',
  G: '#2c5e38',
}

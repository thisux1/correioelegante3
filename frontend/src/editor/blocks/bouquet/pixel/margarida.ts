/**
 * Pixel-art daisy (margarida) head for the procedural bouquet.
 *
 * Face-on bloom, 15 cols x 15 rows. Eight fat ray petals in a ring — each
 * fully outlined with `o` so white petals stay visible on any background —
 * around a domed `y` heart with `n` seed speckles. Lit petals carry `l`,
 * `d` marks where petals tuck behind the disk.
 *
 * Petal cells use the recolorable ramp (`o d m l h`) so the daisy follows
 * the user's petal color; the heart is fixed yellow. '.' is transparent.
 */
export const SPRITE: readonly string[] = [
  '......ooo......',
  '......olo......',
  '..ooo.olo.ooo..',
  '..olo..d..mmo..',
  '...omdeyydoo...',
  '.....eeyyy.....',
  'ooo.yeynnyy.ooo',
  'olldyynynkydmmo',
  'ooo.yynnkky.ooo',
  '.....yyykk.....',
  '...oodyyydoo...',
  '..omm..d..mmo..',
  '..ooo.omo.ooo..',
  '......oGo......',
  '......ggg......',
]

export const PETAL = '#fdf8ee'

export const FIXED: Record<string, string> = {
  e: '#ffd54a',
  y: '#f2b705',
  k: '#d99a06',
  n: '#8a5a1f',
  g: '#3e8a4e',
  G: '#2c5e38',
}

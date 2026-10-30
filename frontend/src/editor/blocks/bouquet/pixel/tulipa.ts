/**
 * Tulip (tulipa) flower head — hand-crafted pixel-art sprite.
 *
 * 15 cols x 14 rows. Three pointed 'o' tips crown a broad U-shaped cup.
 * The left flank is 'l'-lit with a small 'h' specular streak on the upper
 * tepals; shading deepens toward the lower right in one clean 'd' mass.
 * A green calyx cup hugs the bloom base.
 *
 * Ramp chars o/d/m/l/h recolor with the user-picked petal color;
 * g/G are fixed calyx greens. '.' is transparent.
 */
export const SPRITE: readonly string[] = [
  '...o...o....o..',
  '..olooomoooo...',
  '.ooollllmmmooo.',
  '.ollllhhdddddmo',
  '.ollllmhhdddddo',
  '.omllmmmmmmmddo',
  '.omllmmmmmmmddo',
  '.ommmmmmmmmmddo',
  '.ommmmmmmmmmddo',
  '.ommmmmmmmmdddo',
  '..oommmmmmddoo.',
  '....oooooooo...',
  '.....ggGGgg....',
  '......gGGg.....',
]

export const PETAL = '#f43f5e'

export const FIXED: Record<string, string> = {
  g: '#3e8a4e',
  G: '#2c5e38',
}

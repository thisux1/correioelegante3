/**
 * Pixel-art sprite data for the procedural bouquet.
 *
 * Each flower head is a string-art sprite. Characters map to colors via two
 * sources:
 *   - the petal ramp chars `o d m l h` (outline → shadow → mid → lit →
 *     highlight) derived from the species default color or the flower's
 *     `color` override;
 *   - `fixed` chars that never recolor (seed disks, daisy hearts, calyx
 *     greens, sparkle white).
 *
 * '.' and ' ' are transparent. Rows may be ragged.
 */

import type { BouquetSpecies, BouquetWrap } from '@/editor/types'
import { rampFromHex } from './color'
import * as pxRosa from './pixel/rosa'
import * as pxGirassol from './pixel/girassol'
import * as pxTulipa from './pixel/tulipa'
import * as pxMargarida from './pixel/margarida'
import * as pxCravo from './pixel/cravo'
import * as pxLavanda from './pixel/lavanda'

export const SPECIES_LABELS: Record<BouquetSpecies, string> = {
  rosa: 'Rosa',
  girassol: 'Girassol',
  tulipa: 'Tulipa',
  margarida: 'Margarida',
  cravo: 'Cravo',
  lavanda: 'Lavanda',
}

export const WRAP_LABELS: Record<BouquetWrap, string> = {
  papel: 'Papel',
  juta: 'Juta',
  celofane: 'Celofane',
}

export interface SpeciesDef {
  sprite: readonly string[]
  /** Base hex used to derive the o/d/m/l/h shading ramp. */
  petal: string
  /** Fixed (non-recolorable) palette chars used by the sprite. */
  fixed: Record<string, string>
}

export const SPECIES: Record<BouquetSpecies, SpeciesDef> = {
  /* Face-on rose — octagonal bloom, G-curl spiral winding into a dark eye. */
  rosa: { petal: pxRosa.PETAL, fixed: pxRosa.FIXED, sprite: pxRosa.SPRITE },

  /* Sunflower — fat petal ring around a dominant two-tone seed disk. */
  girassol: { petal: pxGirassol.PETAL, fixed: pxGirassol.FIXED, sprite: pxGirassol.SPRITE },

  /* Tulip — three-point crown over a broad U-cup, calyx at base. */
  tulipa: { petal: pxTulipa.PETAL, fixed: pxTulipa.FIXED, sprite: pxTulipa.SPRITE },

  /* Daisy — fully outlined fat petals around a seeded yellow heart. */
  margarida: {
    petal: pxMargarida.PETAL,
    fixed: pxMargarida.FIXED,
    sprite: pxMargarida.SPRITE,
  },

  /* Carnation — frilled fan with zigzag crown, tapering into a calyx cup. */
  cravo: { petal: pxCravo.PETAL, fixed: pxCravo.FIXED, sprite: pxCravo.SPRITE },

  /* Lavender — dense bud cone tapering to a pointed tip over a thin stem. */
  lavanda: { petal: pxLavanda.PETAL, fixed: pxLavanda.FIXED, sprite: pxLavanda.SPRITE },
}

/** Full char→color map for a flower, honoring the `color` override. */
export function flowerPalette(
  species: BouquetSpecies,
  override?: string,
): Record<string, string> {
  const def = SPECIES[species] ?? SPECIES.rosa
  const ramp = rampFromHex(override ?? def.petal, def.petal)
  return { ...ramp, ...def.fixed }
}

/* ------------------------------------------------------------------ */
/* Greens shared by stems, leaves and filler sprigs.                   */
/* ------------------------------------------------------------------ */

export const GREEN = {
  stem: '#3e8a4e',
  stemDark: '#2c5e38',
  stemLight: '#57a667',
  leaf: '#3e8a4e',
  leafLight: '#6fbb7d',
  leafDark: '#2c5e38',
  filler: '#4d9d5f',
  breath: '#fecdd3',
} as const

export const LEAF_PALETTE: Record<string, string> = {
  g: GREEN.leafDark,
  G: GREEN.leaf,
  L: GREEN.leafLight,
}

/** Leaf pointing left; flipped horizontally when placed on the right. */
export const LEAF_SPRITE = ['g...gg', 'gGgGGg', 'gGLGGg', '.gggg.'] as const

/* ------------------------------------------------------------------ */
/* Wrap palettes (paper / jute / cellophane).                          */
/* ------------------------------------------------------------------ */

export interface WrapPalette {
  light: string
  base: string
  shade: string
  deep: string
  outline: string
}

export const WRAP_PALETTES: Record<BouquetWrap, WrapPalette> = {
  papel: {
    light: '#ffe4ec',
    base: '#fecdd3',
    shade: '#fda4af',
    deep: '#f38ba3',
    outline: '#d14d72',
  },
  juta: {
    light: '#e8c9a0',
    base: '#d4a574',
    shade: '#b98a5c',
    deep: '#9a6f45',
    outline: '#7d5733',
  },
  celofane: {
    light: '#ffffff',
    base: '#fbd9e5',
    shade: '#f3bccd',
    deep: '#eb9eb8',
    outline: '#d97a9e',
  },
}

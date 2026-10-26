/**
 * Premium vector renderer for the bouquet.
 *
 * Draws the same deterministic scene as the pixel painter (`scene.ts`) as
 * smooth SVG: gradient-shaded species heads, curved stems that grow from the
 * wrap upward, leaves that unfurl, a ribbon that ties itself, and a gentle
 * idle sway. Growth choreography only runs when `bloom` is true — in edit
 * mode or under prefers-reduced-motion the art renders in its final state.
 */

import { useId } from 'react'
import { motion } from 'framer-motion'
import type { BouquetSpecies } from '@/editor/types'
import { rampFromHex } from './color'
import { SPECIES, GREEN, WRAP_PALETTES } from './sprites'
import type { BouquetScene, SceneFlower } from './scene'
import type { FlowerHeadProps } from './heads/types'
import { RosaHead } from './heads/Rosa'
import { GirassolHead } from './heads/Girassol'
import { TulipaHead } from './heads/Tulipa'
import { MargaridaHead } from './heads/Margarida'
import { CravoHead } from './heads/Cravo'
import { LavandaHead } from './heads/Lavanda'

const fmt = (n: number) => Math.round(n * 100) / 100

/* ------------------------------------------------------------------ */
/* Choreography                                                        */
/* ------------------------------------------------------------------ */

const stemDelay = (order: number) => 0.35 + order * 0.08
const headDelay = (order: number) => stemDelay(order) + 0.72
const leafDelay = (order: number) => stemDelay(order) + 0.45

const BLOOM_SPRING = { type: 'spring', stiffness: 300, damping: 17 } as const

/* ------------------------------------------------------------------ */
/* Species heads — one file per species under ./heads, each owning its */
/* own bloom choreography driven by the shared `bloom`/`delay` gate.   */
/* ------------------------------------------------------------------ */

const HEAD_RENDERERS: Record<
  BouquetSpecies,
  (props: FlowerHeadProps) => React.ReactNode
> = {
  rosa: RosaHead,
  girassol: GirassolHead,
  tulipa: TulipaHead,
  margarida: MargaridaHead,
  cravo: CravoHead,
  lavanda: LavandaHead,
}

/* ------------------------------------------------------------------ */
/* Plant pieces                                                        */
/* ------------------------------------------------------------------ */

function Leaf({
  x,
  y,
  right,
  delay,
  bloom,
}: {
  x: number
  y: number
  right: boolean
  delay: number
  bloom: boolean
}) {
  const rotate = right ? -24 : 204
  return (
    <g transform={`translate(${fmt(x)} ${fmt(y)})`}>
      <motion.g
        transform={`rotate(${rotate})`}
        initial={bloom ? { scale: 0, opacity: 0 } : false}
        animate={bloom ? { scale: 1, opacity: 1 } : undefined}
        transition={bloom ? { ...BLOOM_SPRING, delay } : undefined}
        style={{ transformBox: 'fill-box', transformOrigin: '0% 50%' }}
      >
        <path
          d="M0 0 C1.9 -1.7 4.2 -2 6 -0.9 C4.2 0.5 1.9 0.7 0 0 Z"
          fill={GREEN.leaf}
          stroke={GREEN.leafDark}
          strokeWidth={0.3}
        />
        <path
          d="M0.7 -0.2 L5 -0.75"
          stroke={GREEN.leafDark}
          strokeWidth={0.32}
          strokeLinecap="round"
          opacity={0.7}
        />
      </motion.g>
    </g>
  )
}

function FlowerHead({
  f,
  bloom,
  uid,
  index,
}: {
  f: SceneFlower
  bloom: boolean
  uid: string
  index: number
}) {
  const ramp = rampFromHex(f.f.color ?? SPECIES[f.f.species].petal)
  const gid = `${uid}-f${index}`
  const Head = HEAD_RENDERERS[f.f.species]
  return (
    <g transform={`translate(${f.hx} ${f.hy})`} data-flower-head="">
      <g
        transform={`rotate(${f.tilt}) scale(${f.scale}) scale(${f.flipX ? -1 : 1} 1)`}
      >
        <Head ramp={ramp} gid={gid} bloom={bloom} delay={headDelay(f.order)} />
      </g>
    </g>
  )
}

/* ------------------------------------------------------------------ */
/* Wrap + ribbon                                                       */
/* ------------------------------------------------------------------ */

const SIL_D = 'M27 82 C36 84.6 60 84.6 69 82 L58.5 117 C52 118.6 44 118.6 37.5 117 Z'
const FLAP_L = 'M27 82 C34 84.8 44 86.5 50 88 L50 117 C45 117.9 40.6 117.7 37.5 117 Z'
const FLAP_R = 'M69 82 C62 84.8 52 86.5 46 88 L46 117 C51 117.9 55.4 117.7 58.5 117 Z'

function WrapAndRibbon({
  scene,
  bloom,
  ribbonDelay,
  uid,
}: {
  scene: BouquetScene
  bloom: boolean
  ribbonDelay: number
  uid: string
}) {
  const wrapPal = WRAP_PALETTES[scene.wrap]
  const ribbon = scene.ribbon
  const celofane = scene.wrap === 'celofane'
  const opacity = celofane ? 0.92 : 1

  return (
    <>
      <defs>
        <linearGradient id={`${uid}-wdeep`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wrapPal.shade} />
          <stop offset="1" stopColor={wrapPal.deep} />
        </linearGradient>
        <linearGradient id={`${uid}-wbase`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wrapPal.light} />
          <stop offset="1" stopColor={wrapPal.base} />
        </linearGradient>
        <linearGradient id={`${uid}-wshade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wrapPal.base} />
          <stop offset="1" stopColor={wrapPal.shade} />
        </linearGradient>
        <linearGradient id={`${uid}-rib`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ribbon.l} />
          <stop offset="1" stopColor={ribbon.m} />
        </linearGradient>
        <clipPath id={`${uid}-wclip`}>
          <path d={SIL_D} />
        </clipPath>
      </defs>

      <motion.g
        initial={bloom ? { y: 9, opacity: 0 } : false}
        animate={bloom ? { y: 0, opacity: 1 } : undefined}
        transition={bloom ? { duration: 0.45, ease: 'easeOut' } : undefined}
      >
        <path d={SIL_D} fill={`url(#${uid}-wdeep)`} opacity={opacity} />
        <path d={FLAP_L} fill={`url(#${uid}-wbase)`} opacity={opacity} />
        <path d={FLAP_R} fill={`url(#${uid}-wshade)`} opacity={opacity} />
        <path d="M40 82 L56 82 L48 91 Z" fill={wrapPal.deep} />

        {scene.wrap === 'papel' && (
          <g opacity={0.5}>
            <path d="M33 94 L39.5 115" stroke={wrapPal.shade} strokeWidth={0.55} strokeLinecap="round" />
            <path d="M63 92 L57 113" stroke={wrapPal.shade} strokeWidth={0.55} strokeLinecap="round" />
            <path
              d="M38 117 C44 118.4 52 118.4 58 117"
              stroke={wrapPal.deep}
              strokeWidth={0.6}
              strokeLinecap="round"
              fill="none"
            />
          </g>
        )}
        {scene.wrap === 'juta' && (
          <g clipPath={`url(#${uid}-wclip)`} opacity={0.4}>
            {[32, 38, 44, 50, 56, 62].map((x) => (
              <path key={`v${x}`} d={`M${x} 82 L${x - 3} 118`} stroke={wrapPal.deep} strokeWidth={0.45} />
            ))}
            {[88, 94, 100, 106, 112].map((y) => (
              <path key={`h${y}`} d={`M25 ${y} L71 ${y}`} stroke={wrapPal.shade} strokeWidth={0.45} />
            ))}
          </g>
        )}
        {celofane && (
          <g>
            {scene.sparkles.map((sp, i) => (
              <circle key={i} cx={sp.x} cy={sp.y} r={0.55} fill="#fda4af" opacity={0.85} />
            ))}
            <path d="M33 88 L38 99" stroke={wrapPal.light} strokeWidth={0.9} strokeLinecap="round" />
            <path d="M60 90 L55 102" stroke={wrapPal.light} strokeWidth={0.9} strokeLinecap="round" />
            <path d="M40 106 L45 114" stroke={wrapPal.light} strokeWidth={0.9} strokeLinecap="round" />
          </g>
        )}

        <path
          d="M27 82 C36 84.6 60 84.6 69 82"
          fill="none"
          stroke={wrapPal.light}
          strokeWidth={0.85}
          strokeLinecap="round"
        />
        <path d={SIL_D} fill="none" stroke={wrapPal.outline} strokeWidth={0.4} opacity={0.7} />
        <path d="M25 82 L32 82 L28.5 77.8 Z" fill={wrapPal.light} />
        <path d="M64 82 L71 82 L67.5 77.8 Z" fill={wrapPal.light} />
      </motion.g>

      <motion.g
        initial={bloom ? { opacity: 0 } : false}
        animate={bloom ? { opacity: 1 } : undefined}
        transition={bloom ? { duration: 0.3, delay: ribbonDelay } : undefined}
      >
        <motion.g
          initial={bloom ? { y: -4, opacity: 0 } : false}
          animate={bloom ? { y: 0, opacity: 1 } : undefined}
          transition={bloom ? { duration: 0.35, delay: ribbonDelay, ease: 'easeOut' } : undefined}
        >
          <path d="M46.5 86.5 L41.5 97.5 L44.5 96 L47.5 98.6 Z" fill={ribbon.d} />
          <path d="M49.5 86.5 L54.5 98.5 L51.5 97 L48.8 99.2 Z" fill={ribbon.m} />
        </motion.g>
        <path
          d="M41 84 L55 84 L55 87.5 L41 87.5 Z"
          fill={`url(#${uid}-rib)`}
          stroke={ribbon.o}
          strokeWidth={0.35}
        />
        <motion.path
          d="M48 85 C45.5 80.4 41.4 79.4 41.9 82.9 C42.3 85.8 45.4 87.6 48 85 Z"
          fill={ribbon.l}
          stroke={ribbon.o}
          strokeWidth={0.35}
          initial={bloom ? { scale: 0 } : false}
          animate={bloom ? { scale: 1 } : undefined}
          transition={bloom ? { ...BLOOM_SPRING, delay: ribbonDelay + 0.15 } : undefined}
          style={{ transformBox: 'fill-box', transformOrigin: 'right bottom' }}
        />
        <motion.path
          d="M48 85 C50.5 80.4 54.6 79.4 54.1 82.9 C53.7 85.8 50.6 87.6 48 85 Z"
          fill={ribbon.l}
          stroke={ribbon.o}
          strokeWidth={0.35}
          initial={bloom ? { scale: 0 } : false}
          animate={bloom ? { scale: 1 } : undefined}
          transition={bloom ? { ...BLOOM_SPRING, delay: ribbonDelay + 0.22 } : undefined}
          style={{ transformBox: 'fill-box', transformOrigin: 'left bottom' }}
        />
        <motion.g
          initial={bloom ? { scale: 0 } : false}
          animate={bloom ? { scale: 1 } : undefined}
          transition={bloom ? { ...BLOOM_SPRING, delay: ribbonDelay + 0.32 } : undefined}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          <rect
            x={45.8}
            y={82.6}
            width={4.4}
            height={3.9}
            rx={1.2}
            fill={ribbon.m}
            stroke={ribbon.o}
            strokeWidth={0.35}
          />
          <path d="M46.5 83.6 L49.5 83.6" stroke={ribbon.l} strokeWidth={0.45} strokeLinecap="round" />
          <path d="M46.5 85.6 L49.5 85.6" stroke={ribbon.d} strokeWidth={0.4} strokeLinecap="round" />
        </motion.g>
      </motion.g>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

export function SvgBouquet({
  scene,
  bloom,
  ariaLabel,
}: {
  scene: BouquetScene
  bloom: boolean
  ariaLabel: string
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const maxOrder = Math.max(0, ...scene.flowers.map((f) => f.order))
  const ribbonDelay = headDelay(maxOrder) + 0.4

  // Heads paint back-to-front (top of the fan first), like the pixel pass.
  const headsByDepth = [...scene.flowers].sort(
    (a, b) => a.hy - b.hy || a.slotIndex - b.slotIndex,
  )

  return (
    <motion.svg
      viewBox="0 0 96 124"
      className="mx-auto h-auto w-full max-w-[300px] drop-shadow-sm"
      role="img"
      aria-label={ariaLabel}
      data-testid="bouquet-art"
      data-art-style="svg"
      animate={bloom ? { scale: [1, 1.012, 1] } : undefined}
      transition={bloom ? { duration: 4.5, repeat: Infinity, ease: 'easeInOut' } : undefined}
    >
      {/* Sway pivots where the stems gather into the wrap. */}
      <g transform="translate(48 82)">
        <motion.g
          animate={bloom ? { rotate: [-0.9, 0.9, -0.9] } : undefined}
          transition={
            bloom
              ? { duration: 6.5, repeat: Infinity, ease: 'easeInOut', delay: ribbonDelay + 0.6 }
              : undefined
          }
        >
          <g transform="translate(-48 -82)">
            {scene.sprigs.map((s, i) => (
              <g key={`sp${i}`}>
                <motion.path
                  d={`M${fmt(s.tip.x)} ${fmt(s.tip.y)} Q${fmt(s.ctrl.x)} ${fmt(s.ctrl.y)} ${fmt(s.end.x)} ${fmt(s.end.y)}`}
                  fill="none"
                  stroke={GREEN.filler}
                  strokeWidth={0.65}
                  strokeLinecap="round"
                  initial={bloom ? { pathLength: 0 } : false}
                  animate={bloom ? { pathLength: 1 } : undefined}
                  transition={
                    bloom
                      ? { duration: 0.55, delay: 0.15 + i * 0.05, ease: 'easeOut' }
                      : undefined
                  }
                />
                {s.buds.map((b, bi) => (
                  <motion.circle
                    key={bi}
                    cx={fmt(b.x)}
                    cy={fmt(b.y)}
                    r={0.65}
                    fill={b.color}
                    initial={bloom ? { scale: 0, opacity: 0 } : false}
                    animate={bloom ? { scale: 1, opacity: 1 } : undefined}
                    transition={
                      bloom
                        ? { ...BLOOM_SPRING, delay: 0.45 + i * 0.05 + bi * 0.04 }
                        : undefined
                    }
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                  />
                ))}
              </g>
            ))}

            {scene.flowers.map((f, i) => (
              <motion.path
                key={`st${i}`}
                d={`M${fmt(f.stem.end.x)} ${fmt(f.stem.end.y)} Q${fmt(f.stem.ctrl.x)} ${fmt(f.stem.ctrl.y)} ${fmt(f.stem.start.x)} ${fmt(f.stem.start.y)}`}
                fill="none"
                stroke={f.stem.color}
                strokeWidth={f.stem.thickness === 2 ? 1.5 : 0.95}
                strokeLinecap="round"
                initial={bloom ? { pathLength: 0 } : false}
                animate={bloom ? { pathLength: 1 } : undefined}
                transition={
                  bloom
                    ? { duration: 0.75, delay: stemDelay(f.order), ease: 'easeOut' }
                    : undefined
                }
              />
            ))}

            {scene.tuft.map((t, i) => (
              <motion.path
                key={`tu${i}`}
                d={`M${fmt(t.x1)} ${fmt(t.y1)} L${fmt(t.x2)} ${fmt(t.y2)}`}
                fill="none"
                stroke={GREEN.filler}
                strokeWidth={0.65}
                strokeLinecap="round"
                initial={bloom ? { pathLength: 0, opacity: 0 } : false}
                animate={bloom ? { pathLength: 1, opacity: 1 } : undefined}
                transition={
                  bloom ? { duration: 0.3, delay: 0.5 + i * 0.03, ease: 'easeOut' } : undefined
                }
              />
            ))}

            {scene.flowers.flatMap((f, fi) =>
              f.leaves.map((leaf, li) => (
                <Leaf
                  key={`lf${fi}-${li}`}
                  x={leaf.x}
                  y={leaf.y}
                  right={leaf.right}
                  delay={leafDelay(f.order) + li * 0.12}
                  bloom={bloom}
                />
              )),
            )}

            {headsByDepth.map((f) => (
              <FlowerHead
                key={`h${scene.flowers.indexOf(f)}`}
                f={f}
                bloom={bloom}
                uid={uid}
                index={scene.flowers.indexOf(f)}
              />
            ))}
          </g>
        </motion.g>
      </g>

      <WrapAndRibbon scene={scene} bloom={bloom} ribbonDelay={ribbonDelay} uid={uid} />
    </motion.svg>
  )
}

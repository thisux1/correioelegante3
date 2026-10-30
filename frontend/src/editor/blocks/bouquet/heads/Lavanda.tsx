/**
 * Lavender sprig head: a slim green stem carrying thirteen teardrop buds in
 * staggered opposite pairs that taper to a pointed tip. Local space — vertical
 * center at origin, tip toward -y. Bloom: stem draws up, buds pop bottom→top.
 */
import { motion } from 'framer-motion'
import type { JSX } from 'react'
import type { FlowerHeadProps } from './types'

const fmt = (n: number) => Math.round(n * 100) / 100

const STEM = '#3e8a4e'
const STEM_DARK = '#2c5e38'

const BUD_SPRING = { type: 'spring', stiffness: 340, damping: 18 } as const
const BUD_BASE = 0.28
const BUD_STAGGER = 0.045

const STEM_D = 'M0 8 C0.6 3.6 -0.6 -2.2 0 -6 C0.3 -8 -0.15 -9.5 0 -10.4'
const BUD_D =
  'M0 -1.85 C1.02 -1.3 1.32 -0.1 0.98 0.85 C0.7 1.75 -0.7 1.75 -0.98 0.85 C-1.32 -0.1 -1.02 -1.3 0 -1.85 Z'
const BRACT_D = 'M0 0 C1.3 -0.15 2.4 0.15 3 1.1 C1.9 1.15 0.7 0.75 0 0 Z'

interface BudSpec {
  x: number
  y: number
  s: number
  a: number
  hi?: boolean
}

interface BractSpec {
  x: number
  y: number
  s: number
  a: number
  flip: boolean
  at: number
}

const PAIR_NODES = [
  { y: 4.4, s: 1 },
  { y: 2.7, s: 0.94 },
  { y: 1.0, s: 0.88 },
  { y: -0.7, s: 0.81 },
] as const

const SINGLE_NODES = [
  { y: -2.7, s: 0.71, side: 1 },
  { y: -4.6, s: 0.62, side: -1 },
  { y: -6.4, s: 0.54, side: 1 },
  { y: -8.2, s: 0.46, side: -1 },
] as const

const BUDS: BudSpec[] = [
  ...PAIR_NODES.flatMap((n): BudSpec[] => {
    const x = 0.7 + 1.35 * n.s
    const a = 26 + 8 * n.s
    return [
      { x: -x, y: n.y, s: n.s, a: -a },
      { x, y: n.y - 0.55, s: n.s * 0.97, a },
    ]
  }),
  ...SINGLE_NODES.map(
    (n, i): BudSpec => ({
      x: n.side * (0.5 + 0.75 * n.s),
      y: n.y,
      s: n.s,
      a: n.side * (20 + 8 * n.s),
      hi: i === SINGLE_NODES.length - 1,
    }),
  ),
  { x: 0, y: -9.9, s: 0.38, a: 0, hi: true },
]

const BRACTS: BractSpec[] = [
  { x: 0.2, y: 5.75, s: 1.05, a: 56, flip: false, at: BUD_BASE - 0.05 },
  { x: -0.2, y: 5.85, s: 1, a: 56, flip: true, at: BUD_BASE - 0.02 },
  ...PAIR_NODES.map((n, i): BractSpec => {
    const flip = i % 2 !== 0
    return {
      x: flip ? -0.15 : 0.15,
      y: n.y + 0.85,
      s: n.s * 0.85,
      a: 34,
      flip,
      at: BUD_BASE + i * 2 * BUD_STAGGER - 0.03,
    }
  }),
  ...SINGLE_NODES.map(
    (n, i): BractSpec => ({
      x: n.side * 0.2,
      y: n.y + 0.85,
      s: n.s * 0.8,
      a: 38,
      flip: n.side < 0,
      at: BUD_BASE + (8 + i) * BUD_STAGGER - 0.03,
    }),
  ),
]

export function LavandaHead({ ramp, gid, bloom, delay }: FlowerHeadProps): JSX.Element {
  return (
    <g>
      <defs>
        <linearGradient id={`${gid}-bud`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.l} />
          <stop offset="0.55" stopColor={ramp.m} />
          <stop offset="1" stopColor={ramp.d} />
        </linearGradient>
        <linearGradient id={`${gid}-budhi`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.h} />
          <stop offset="0.55" stopColor={ramp.l} />
          <stop offset="1" stopColor={ramp.m} />
        </linearGradient>
      </defs>

      <motion.path
        d={STEM_D}
        fill="none"
        stroke={STEM_DARK}
        strokeWidth={1.1}
        strokeLinecap="round"
        initial={bloom ? { pathLength: 0 } : false}
        animate={bloom ? { pathLength: 1 } : undefined}
        transition={bloom ? { duration: 0.5, delay, ease: 'easeOut' } : undefined}
      />
      <motion.path
        d={STEM_D}
        fill="none"
        stroke={STEM}
        strokeWidth={0.62}
        strokeLinecap="round"
        initial={bloom ? { pathLength: 0 } : false}
        animate={bloom ? { pathLength: 1 } : undefined}
        transition={bloom ? { duration: 0.5, delay, ease: 'easeOut' } : undefined}
      />

      {BRACTS.map((b, i) => (
        <g
          key={`br${i}`}
          transform={`translate(${fmt(b.x)} ${fmt(b.y)})${b.flip ? ' scale(-1 1)' : ''} rotate(${fmt(b.a)}) scale(${fmt(b.s)})`}
        >
          <motion.path
            d={BRACT_D}
            fill={STEM}
            stroke={STEM_DARK}
            strokeWidth={0.25}
            initial={bloom ? { scale: 0, opacity: 0 } : false}
            animate={bloom ? { scale: 1, opacity: 1 } : undefined}
            transition={bloom ? { ...BUD_SPRING, delay: delay + b.at } : undefined}
            style={{ transformBox: 'fill-box', transformOrigin: '0% 50%' }}
          />
        </g>
      ))}

      {BUDS.map((b, i) => (
        <g
          key={`bd${i}`}
          transform={`translate(${fmt(b.x)} ${fmt(b.y)}) rotate(${fmt(b.a)}) scale(${fmt(b.s)})`}
        >
          <motion.g
            initial={bloom ? { scale: 0, opacity: 0 } : false}
            animate={bloom ? { scale: 1, opacity: 1 } : undefined}
            transition={
              bloom ? { ...BUD_SPRING, delay: delay + BUD_BASE + i * BUD_STAGGER } : undefined
            }
            style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          >
            <path
              d={BUD_D}
              fill={`url(#${gid}-${b.hi ? 'budhi' : 'bud'})`}
              stroke={ramp.o}
              strokeWidth={0.3}
            />
            <ellipse cx={-0.34} cy={-0.72} rx={0.26} ry={0.5} fill={ramp.h} opacity={0.7} />
            {b.hi && (
              <motion.ellipse
                cx={0.05}
                cy={-1.08}
                rx={0.42}
                ry={0.6}
                fill={ramp.h}
                opacity={0.85}
                initial={bloom ? { opacity: 0 } : false}
                animate={bloom ? { opacity: 0.85 } : undefined}
                transition={
                  bloom ? { duration: 0.25, delay: delay + 0.88, ease: 'easeOut' } : undefined
                }
              />
            )}
          </motion.g>
        </g>
      ))}
    </g>
  )
}

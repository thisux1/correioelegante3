/**
 * Carnation (cravo) head — a face-on ball of frilled petal rings generated
 * from wavy r(θ) curves. Bloom: tight bud → rings ruffle open core-first
 * → petal creases fade in → the pointed calyx settles beneath the ball.
 */

import { motion } from 'framer-motion'
import type { JSX } from 'react'
import type { FlowerHeadProps } from './types'

const fmt = (n: number) => Math.round(n * 100) / 100

const SPRING = { type: 'spring', stiffness: 310, damping: 18 } as const

const CALYX = '#3e8a4e'
const CALYX_DARK = '#2c5e38'

interface RuffleSpec {
  r: number
  a1: number
  k1: number
  p1: number
  a2: number
  k2: number
  p2: number
}

const boundary = (s: RuffleSpec, t: number) =>
  s.r + s.a1 * Math.sin(s.k1 * t + s.p1) + s.a2 * Math.sin(s.k2 * t + s.p2)

/** Closed frilled ring — r(θ) = r + a1·sin(k1·θ+p1) + a2·sin(k2·θ+p2). */
function rufflePath(s: RuffleSpec): string {
  const steps = Math.max(56, s.k1 * 7)
  const pts: string[] = []
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2
    const rr = boundary(s, t)
    pts.push(`${i === 0 ? 'M' : 'L'}${fmt(rr * Math.cos(t))} ${fmt(rr * Math.sin(t))}`)
  }
  return `${pts.join('')}Z`
}

/** Radial petal crease — an S-squiggle running from r0 to r1 at angle a. */
function crease(a: number, r0: number, r1: number, bend: number): string {
  const p = (r: number, da: number) =>
    `${fmt(r * Math.cos(a + da))} ${fmt(r * Math.sin(a + da))}`
  const d = r1 - r0
  return `M${p(r0, 0)} Q${p(r0 + d * 0.4, bend)} ${p(r0 + d * 0.62, bend * 0.45)} Q${p(r0 + d * 0.84, -bend * 0.55)} ${p(r1, 0)}`
}

/** Pointed sepal triangle jutting outward from r0 to r1 at angle a. */
function sepalTip(a: number, r0: number, r1: number, halfW: number): string {
  const dx = Math.cos(a)
  const dy = Math.sin(a)
  const px = -dy
  const py = dx
  const bx = dx * r0
  const by = dy * r0
  return `M${fmt(bx - px * halfW)} ${fmt(by - py * halfW)}L${fmt(dx * r1)} ${fmt(dy * r1)}L${fmt(bx + px * halfW)} ${fmt(by + py * halfW)}Z`
}

const OUTER: RuffleSpec = { r: 7.6, a1: 1.0, k1: 9, p1: 0.7, a2: 0.28, k2: 16, p2: 2.1 }
const MID: RuffleSpec = { r: 5.9, a1: 0.85, k1: 8, p1: 2.0, a2: 0.24, k2: 15, p2: 0.6 }
const INNER: RuffleSpec = { r: 4.1, a1: 0.68, k1: 7, p1: 4.1, a2: 0.2, k2: 13, p2: 3.0 }
const CORE: RuffleSpec = { r: 2.5, a1: 0.55, k1: 6, p1: 1.1, a2: 0.18, k2: 11, p2: 2.6 }

interface Crease {
  d: string
  lit: boolean
}

function bandCreases(
  spec: RuffleSpec,
  angles: readonly number[],
  lit: readonly boolean[],
  len: number,
  inset: number,
  floor: number,
): Crease[] {
  return angles.map((a, i) => {
    const r1 = boundary(spec, a) - inset
    const r0 = Math.max(r1 - len, floor)
    return { d: crease(a, r0, r1, (i % 2 === 0 ? 1 : -1) * 0.14), lit: lit[i] }
  })
}

/** Short highlight arc hugging a ruffle crest — rim light on the frills. */
function crestGlint(spec: RuffleSpec, a: number): string {
  const p = (r: number, da: number) =>
    `${fmt(r * Math.cos(a + da))} ${fmt(r * Math.sin(a + da))}`
  const r = boundary(spec, a)
  return `M${p(r - 1.0, -0.14)} Q${p(r - 0.05, 0)} ${p(r - 1.0, 0.14)}`
}

interface Ring {
  d: string
  grad: string
  stroke: 'o' | 'd' | 'm'
  sw: number
  rot: number
  spin: number
  at: number
  creases: Crease[]
}

const RINGS: Ring[] = [
  {
    d: rufflePath(OUTER),
    grad: 'r0',
    stroke: 'o',
    sw: 0.4,
    rot: -8,
    spin: 16,
    at: 0.27,
    creases: bandCreases(
      OUTER,
      [0.1, 0.8, 2.19, 2.89, 3.59, 4.29, 4.98, 5.68],
      [false, false, false, false, true, true, true, false],
      1.35,
      0.28,
      7.05,
    ),
  },
  {
    d: rufflePath(MID),
    grad: 'r1',
    stroke: 'd',
    sw: 0.32,
    rot: 7,
    spin: -14,
    at: 0.18,
    creases: bandCreases(
      MID,
      [0.73, 1.52, 2.3, 3.09, 3.87, 4.66, 5.44, 6.23],
      [false, false, false, true, true, true, false, false],
      0.95,
      0.22,
      5.05,
    ),
  },
  {
    d: rufflePath(INNER),
    grad: 'r2',
    stroke: 'd',
    sw: 0.28,
    rot: -5,
    spin: 12,
    at: 0.09,
    creases: bandCreases(
      INNER,
      [0.53, 1.43, 2.33, 3.23, 4.13, 5.02, 5.92],
      [false, false, false, true, true, true, false],
      0.72,
      0.18,
      3.32,
    ),
  },
]

const CORE_D = rufflePath(CORE)

const GLINTS = [crestGlint(OUTER, 3.59), crestGlint(OUTER, 4.29), crestGlint(OUTER, 4.98)]

const CORE_VEINS: { d: string; c: 'o' | 'd' | 'm'; w: number }[] = [
  { d: 'M-1.35 -0.15 Q-0.5 -1.05 0.6 -0.9', c: 'd', w: 0.34 },
  { d: 'M-1.15 0.85 Q-0.1 1.5 1.05 0.75', c: 'd', w: 0.34 },
  { d: 'M-0.55 0.35 Q0.35 -0.35 1.2 0.3', c: 'm', w: 0.3 },
  { d: 'M-0.15 0.55 Q0.45 0.3 0.35 -0.2', c: 'o', w: 0.42 },
]

const SEPALS: { a: number; r1: number; w: number; dark: boolean }[] = [
  { a: 1.02, r1: 7.95, w: 0.62, dark: false },
  { a: 1.3, r1: 8.0, w: 0.66, dark: true },
  { a: 1.5708, r1: 9.35, w: 0.7, dark: false },
  { a: 1.84, r1: 7.85, w: 0.66, dark: true },
  { a: 2.1, r1: 8.6, w: 0.6, dark: false },
]

export function CravoHead({ ramp, gid, bloom, delay }: FlowerHeadProps): JSX.Element {
  return (
    <g>
      <defs>
        <radialGradient id={`${gid}-r0`} cx="0.42" cy="0.38" r="0.82">
          <stop offset="0" stopColor={ramp.l} />
          <stop offset="0.55" stopColor={ramp.m} />
          <stop offset="1" stopColor={ramp.d} />
        </radialGradient>
        <radialGradient id={`${gid}-r1`} cx="0.42" cy="0.36" r="0.85">
          <stop offset="0" stopColor={ramp.h} />
          <stop offset="0.55" stopColor={ramp.l} />
          <stop offset="1" stopColor={ramp.m} />
        </radialGradient>
        <radialGradient id={`${gid}-r2`} cx="0.44" cy="0.36" r="0.9">
          <stop offset="0" stopColor={ramp.h} />
          <stop offset="0.62" stopColor={ramp.h} />
          <stop offset="1" stopColor={ramp.l} />
        </radialGradient>
        <clipPath id={`${gid}-clip`}>
          <path d={RINGS[0].d} transform={`rotate(${RINGS[0].rot})`} />
        </clipPath>
      </defs>

      <motion.g
        initial={bloom ? { scale: 0.5, y: 2.2, opacity: 0 } : false}
        animate={bloom ? { scale: 1, y: 0, opacity: 1 } : undefined}
        transition={bloom ? { ...SPRING, delay: delay + 0.34 } : undefined}
        style={{ transformBox: 'fill-box', transformOrigin: '50% 0%' }}
      >
        <path
          d="M-2.9 6.5 C-3.15 7.9 -2.6 9.1 -1.8 9.9 L0 10.35 L1.8 9.9 C2.6 9.1 3.15 7.9 2.9 6.5 C1.6 7.3 -1.6 7.3 -2.9 6.5 Z"
          fill={CALYX}
          stroke={CALYX_DARK}
          strokeWidth={0.3}
          strokeLinejoin="round"
        />
        <path d="M0 7.2 L0 10.1" stroke={CALYX_DARK} strokeWidth={0.28} strokeLinecap="round" opacity={0.75} />
        <path d="M-1.6 7.2 C-1.5 8.4 -1.3 9.3 -0.9 9.9" fill="none" stroke={CALYX_DARK} strokeWidth={0.28} strokeLinecap="round" opacity={0.75} />
        <path d="M1.6 7.2 C1.5 8.4 1.3 9.3 0.9 9.9" fill="none" stroke={CALYX_DARK} strokeWidth={0.28} strokeLinecap="round" opacity={0.75} />
        {SEPALS.map((s, i) => (
          <path
            key={i}
            d={sepalTip(s.a, 6.2, s.r1, s.w)}
            fill={s.dark ? CALYX_DARK : CALYX}
            stroke={CALYX_DARK}
            strokeWidth={0.26}
            strokeLinejoin="round"
          />
        ))}
      </motion.g>

      <motion.g
        initial={bloom ? { scale: 0.62, opacity: 0.35 } : false}
        animate={bloom ? { scale: 1, opacity: 1 } : undefined}
        transition={bloom ? { ...SPRING, delay } : undefined}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        {RINGS.map((ring, ri) => (
          <motion.g
            key={ri}
            initial={bloom ? { scale: 0.14, rotate: ring.spin, opacity: 0 } : false}
            animate={bloom ? { scale: 1, rotate: 0, opacity: 1 } : undefined}
            transition={bloom ? { ...SPRING, delay: delay + ring.at } : undefined}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          >
            <g transform={`rotate(${ring.rot})`}>
              <path
                d={ring.d}
                fill={`url(#${gid}-${ring.grad})`}
                stroke={ramp[ring.stroke]}
                strokeWidth={ring.sw}
                strokeLinejoin="round"
              />
              <motion.g
                initial={bloom ? { opacity: 0 } : false}
                animate={bloom ? { opacity: 1 } : undefined}
                transition={bloom ? { duration: 0.38, delay: delay + 0.52 + ri * 0.05 } : undefined}
              >
                {ring.creases.map((c, ci) => (
                  <path
                    key={ci}
                    d={c.d}
                    fill="none"
                    stroke={c.lit ? ramp.h : ramp.d}
                    strokeWidth={0.3}
                    strokeLinecap="round"
                    opacity={0.55}
                  />
                ))}
                {ri === 0 &&
                  GLINTS.map((d) => (
                    <path
                      key={d}
                      d={d}
                      fill="none"
                      stroke={ramp.h}
                      strokeWidth={0.5}
                      strokeLinecap="round"
                      opacity={0.85}
                    />
                  ))}
              </motion.g>
            </g>
          </motion.g>
        ))}

        <motion.g
          initial={bloom ? { scale: 0.1, rotate: -12, opacity: 0 } : false}
          animate={bloom ? { scale: 1, rotate: 0, opacity: 1 } : undefined}
          transition={bloom ? { ...SPRING, delay } : undefined}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          <path d={CORE_D} fill={ramp.h} stroke={ramp.d} strokeWidth={0.26} strokeLinejoin="round" />
          <motion.g
            initial={bloom ? { opacity: 0 } : false}
            animate={bloom ? { opacity: 1 } : undefined}
            transition={bloom ? { duration: 0.36, delay: delay + 0.48 } : undefined}
          >
            {CORE_VEINS.map((v, i) => (
              <path
                key={i}
                d={v.d}
                fill="none"
                stroke={ramp[v.c]}
                strokeWidth={v.w}
                strokeLinecap="round"
                opacity={0.6}
              />
            ))}
          </motion.g>
        </motion.g>

        <g clipPath={`url(#${gid}-clip)`}>
          <ellipse cx={1.9} cy={2.7} rx={6.8} ry={6.4} fill={ramp.o} opacity={0.15} />
          <ellipse cx={-2.4} cy={-2.7} rx={6} ry={5.4} fill={ramp.h} opacity={0.2} />
        </g>
      </motion.g>
    </g>
  )
}

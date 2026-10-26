/**
 * Margarida (daisy) head — face-on ring of slim petals around a domed floret
 * disk. Local coordinates, bloom centered at (0, 0); growth choreography
 * (disk pop → petals unfurl → stipples) runs only when `bloom` is true.
 */

import { motion } from 'framer-motion'
import type { JSX } from 'react'
import type { FlowerHeadProps } from './types'

const fmt = (n: number) => Math.round(n * 100) / 100

/* Slim rounded teardrop pointing up — base y=-1.5, tip y=-9 (~18 diameter). */
const PETAL_D =
  'M0 -1.5 C-1.15 -2.3 -1.7 -4.4 -1.35 -6.5 C-1.05 -8.3 -0.42 -9 0 -9 C0.42 -9 1.05 -8.3 1.35 -6.5 C1.7 -4.4 1.15 -2.3 0 -1.5 Z'

interface PetalSpec {
  a: number
  s: number
  dir: 1 | -1
}

/* 15 main petals with deterministic angle/length jitter for an organic feel. */
const PETALS: PetalSpec[] = Array.from({ length: 15 }, (_, i) => ({
  a: i * 24 + Math.sin(i * 2.7) * 4.2,
  s: 0.88 + (Math.sin(i * 1.9 + 1.3) * 0.5 + 0.5) * 0.17,
  dir: i % 2 === 0 ? 1 : -1,
}))

/* Shorter second ring peeking through every other gap between main petals. */
const BACK_PETALS: PetalSpec[] = Array.from({ length: 8 }, (_, i) => ({
  a: (i * 2 + 0.5) * 24 + Math.sin(i * 3.1) * 3,
  s: 0.56 + (Math.sin(i * 2.3 + 0.7) * 0.5 + 0.5) * 0.08,
  dir: i % 2 === 0 ? -1 : 1,
}))

/* Two floret rings stippling the dome — fixed positions, alternating ambers. */
const FLORETS = [
  ...Array.from({ length: 6 }, (_, i) => ({
    a: (i / 6) * Math.PI * 2 + 0.5,
    rr: 1.02,
    r: 0.24,
    c: i % 2 === 0 ? '#c98a04' : '#b87e04',
  })),
  ...Array.from({ length: 11 }, (_, i) => ({
    a: (i / 11) * Math.PI * 2 + 0.15,
    rr: 1.92,
    r: 0.27,
    c: i % 3 === 0 ? '#ffe08a' : i % 2 === 0 ? '#a86e03' : '#8f5f02',
  })),
].map((f) => ({ x: fmt(Math.cos(f.a) * f.rr), y: fmt(Math.sin(f.a) * f.rr), r: f.r, c: f.c }))

const DISK_SPRING = { type: 'spring', stiffness: 340, damping: 16 } as const
const PETAL_SPRING = { type: 'spring', stiffness: 300, damping: 17 } as const
const STIPPLE_SPRING = { type: 'spring', stiffness: 320, damping: 18 } as const

export function MargaridaHead({ ramp, gid, bloom, delay }: FlowerHeadProps): JSX.Element {
  return (
    <g>
      <defs>
        <linearGradient id={`${gid}-petal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.h} />
          <stop offset="0.55" stopColor={ramp.m} />
          <stop offset="1" stopColor={ramp.d} />
        </linearGradient>
        <radialGradient id={`${gid}-disk`} cx="0.42" cy="0.38" r="0.85">
          <stop offset="0" stopColor="#ffd54a" />
          <stop offset="0.55" stopColor="#f2b705" />
          <stop offset="1" stopColor="#d99a06" />
        </radialGradient>
      </defs>

      <path
        d="M-2.7 3.6 C-1.4 5.7 1.4 5.7 2.7 3.6 L1.7 6.3 L0 7 L-1.7 6.3 Z"
        fill="#2c5e38"
      />

      {BACK_PETALS.map((p, i) => (
        <g key={`b${i}`} transform={`rotate(${fmt(p.a)})`}>
          <motion.g
            initial={bloom ? { scale: 0, rotate: p.dir * 38, opacity: 0 } : false}
            animate={bloom ? { scale: p.s, rotate: 0, opacity: 1 } : undefined}
            transition={
              bloom ? { ...PETAL_SPRING, delay: delay + 0.1 + i * 0.028 } : undefined
            }
            style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          >
            <path
              d={PETAL_D}
              fill={`url(#${gid}-petal)`}
              stroke={ramp.d}
              strokeWidth={0.22}
              opacity={0.95}
            />
          </motion.g>
        </g>
      ))}

      {PETALS.map((p, i) => (
        <g key={`p${i}`} transform={`rotate(${fmt(p.a)})`}>
          <motion.g
            initial={bloom ? { scale: 0.05, rotate: p.dir * 48, opacity: 0 } : false}
            animate={bloom ? { scale: p.s, rotate: 0, opacity: 1 } : undefined}
            transition={
              bloom ? { ...PETAL_SPRING, delay: delay + 0.16 + i * 0.03 } : undefined
            }
            style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          >
            <path
              d={PETAL_D}
              fill={`url(#${gid}-petal)`}
              stroke={ramp.d}
              strokeWidth={0.24}
            />
            <path
              d="M0 -2.3 L0 -7.3"
              stroke={ramp.d}
              strokeWidth={0.3}
              strokeLinecap="round"
              opacity={0.3}
            />
          </motion.g>
        </g>
      ))}

      <motion.g
        initial={bloom ? { scale: 0, opacity: 0 } : false}
        animate={bloom ? { scale: 1, opacity: 1 } : undefined}
        transition={bloom ? { ...DISK_SPRING, delay } : undefined}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        <circle r={2.75} fill={`url(#${gid}-disk)`} stroke="#b87e04" strokeWidth={0.3} />
        <ellipse cx={-0.7} cy={-0.9} rx={1.05} ry={0.62} fill="#ffe08a" opacity={0.7} />
      </motion.g>

      {FLORETS.map((f, i) => (
        <motion.circle
          key={`s${i}`}
          cx={f.x}
          cy={f.y}
          r={f.r}
          fill={f.c}
          initial={bloom ? { scale: 0, opacity: 0 } : false}
          animate={bloom ? { scale: 1, opacity: 1 } : undefined}
          transition={
            bloom ? { ...STIPPLE_SPRING, delay: delay + 0.5 + i * 0.022 } : undefined
          }
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      ))}
    </g>
  )
}

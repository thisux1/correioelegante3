/**
 * Girassol (sunflower) head — two offset rings of pointed gradient spears
 * around a big brown phyllotaxis-seeded disk. Local coordinates, bloom
 * centered at (0, 0); disk pops first, then rings unfurl and seeds stipple.
 */

import { motion } from 'framer-motion'
import type { JSX } from 'react'
import type { FlowerHeadProps } from './types'

const fmt = (n: number) => Math.round(n * 100) / 100

/* Slim pointed spear pointing up — base y=-3.4 under the disk, tip y=-10.95. */
const PETAL_D =
  'M0 -3.4 C-1.7 -4.5 -2.15 -7.1 -1.05 -9.55 C-0.6 -10.45 -0.22 -10.95 0 -10.95 C0.22 -10.95 0.6 -10.45 1.05 -9.55 C2.15 -7.1 1.7 -4.5 0 -3.4 Z'
const VEIN_D = 'M0 -4.4 C-0.32 -6.6 -0.26 -8.7 0 -10.2'

interface PetalSpec {
  a: number
  s: number
  dir: 1 | -1
}

/* 14 long outer spears with deterministic angle/length jitter. */
const OUTER: PetalSpec[] = Array.from({ length: 14 }, (_, i) => ({
  a: i * (360 / 14) + Math.sin(i * 2.3) * 3,
  s: 0.9 + (Math.sin(i * 1.7 + 0.9) * 0.5 + 0.5) * 0.1,
  dir: i % 2 === 0 ? 1 : -1,
}))

/* 9 shorter inner spears, offset half a step to peek through outer gaps. */
const INNER: PetalSpec[] = Array.from({ length: 9 }, (_, i) => ({
  a: i * 40 + 19 + Math.sin(i * 2.9 + 0.4) * 3,
  s: 0.68 + (Math.sin(i * 2.1 + 1.7) * 0.5 + 0.5) * 0.08,
  dir: i % 2 === 0 ? -1 : 1,
}))

interface Seed {
  x: number
  y: number
  r: number
  c: string
}

/* Loose phyllotaxis spiral — golden angle, brown heart, golden rim florets. */
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
const SEEDS: Seed[] = Array.from({ length: 28 }, (_, i) => {
  const t = (i + 0.5) / 28
  const rr = 3.28 * Math.sqrt(t)
  const a = i * GOLDEN
  const c =
    t > 0.72
      ? i % 2 === 0
        ? '#e0a83c'
        : '#c9862a'
      : i % 4 === 0
        ? '#8a5a2a'
        : i % 4 === 1
          ? '#5d3a1a'
          : i % 4 === 2
            ? '#6e451f'
            : '#4a2c14'
  return { x: fmt(rr * Math.cos(a)), y: fmt(rr * Math.sin(a)), r: fmt(0.22 + 0.2 * t), c }
})

/* Tiny lighter florets ringing the disk rim. */
const FLORETS = Array.from({ length: 12 }, (_, i) => {
  const a = (i * 30 + 15) * (Math.PI / 180)
  return { x: fmt(3.62 * Math.cos(a)), y: fmt(3.62 * Math.sin(a)) }
})

const DISK_SPRING = { type: 'spring', stiffness: 340, damping: 17 } as const
const PETAL_SPRING = { type: 'spring', stiffness: 300, damping: 18 } as const
const STIPPLE_SPRING = { type: 'spring', stiffness: 320, damping: 19 } as const

export function GirassolHead({ ramp, gid, bloom, delay }: FlowerHeadProps): JSX.Element {
  return (
    <g>
      <defs>
        <linearGradient id={`${gid}-petal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.l} />
          <stop offset="0.55" stopColor={ramp.m} />
          <stop offset="1" stopColor={ramp.d} />
        </linearGradient>
        <linearGradient id={`${gid}-petalIn`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.h} />
          <stop offset="0.55" stopColor={ramp.l} />
          <stop offset="1" stopColor={ramp.m} />
        </linearGradient>
        <radialGradient id={`${gid}-disk`} cx="0.42" cy="0.38" r="0.8">
          <stop offset="0" stopColor="#8a5a2a" />
          <stop offset="0.55" stopColor="#5d3a1a" />
          <stop offset="1" stopColor="#3a2410" />
        </radialGradient>
      </defs>

      <path
        d="M-3.3 4 C-1.8 6.3 1.8 6.3 3.3 4 L2.1 7.1 L0 7.9 L-2.1 7.1 Z"
        fill="#2c5e38"
      />

      {OUTER.map((p, i) => (
        <g key={`o${i}`} transform={`rotate(${fmt(p.a)})`}>
          <motion.g
            initial={bloom ? { scale: 0.08, rotate: p.dir * 52, opacity: 0 } : false}
            animate={bloom ? { scale: p.s, rotate: 0, opacity: 1 } : undefined}
            transition={
              bloom ? { ...PETAL_SPRING, delay: delay + 0.14 + i * 0.035 } : undefined
            }
            style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          >
            <path
              d={PETAL_D}
              fill={`url(#${gid}-petal)`}
              stroke={ramp.o}
              strokeWidth={0.3}
            />
            <path
              d={VEIN_D}
              fill="none"
              stroke={ramp.d}
              strokeWidth={0.26}
              strokeLinecap="round"
              opacity={0.45}
            />
          </motion.g>
        </g>
      ))}

      {INNER.map((p, i) => (
        <g key={`i${i}`} transform={`rotate(${fmt(p.a)})`}>
          <motion.g
            initial={bloom ? { scale: 0.08, rotate: p.dir * 44, opacity: 0 } : false}
            animate={bloom ? { scale: p.s, rotate: 0, opacity: 1 } : undefined}
            transition={
              bloom ? { ...PETAL_SPRING, delay: delay + 0.3 + i * 0.038 } : undefined
            }
            style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
          >
            <path
              d={PETAL_D}
              fill={`url(#${gid}-petalIn)`}
              stroke={ramp.d}
              strokeWidth={0.28}
            />
          </motion.g>
        </g>
      ))}

      <motion.g
        initial={bloom ? { scale: 0.3, opacity: 0 } : false}
        animate={bloom ? { scale: 1, opacity: 1 } : undefined}
        transition={bloom ? { ...DISK_SPRING, delay } : undefined}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        <circle r={3.95} fill={`url(#${gid}-disk)`} stroke="#2a1709" strokeWidth={0.35} />
        <circle r={3.55} fill="none" stroke="#4a2c14" strokeWidth={0.3} opacity={0.5} />
        <ellipse cx={-0.8} cy={-1} rx={1.3} ry={0.8} fill="#a06c34" opacity={0.45} />
      </motion.g>

      {SEEDS.map((s, i) => (
        <motion.circle
          key={`s${i}`}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill={s.c}
          initial={bloom ? { scale: 0, opacity: 0 } : false}
          animate={bloom ? { scale: 1, opacity: 1 } : undefined}
          transition={
            bloom ? { ...STIPPLE_SPRING, delay: delay + 0.44 + i * 0.016 } : undefined
          }
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      ))}

      {FLORETS.map((f, i) => (
        <motion.circle
          key={`f${i}`}
          cx={f.x}
          cy={f.y}
          r={0.2}
          fill={i % 2 === 0 ? '#f0b73a' : '#d99a2e'}
          initial={bloom ? { scale: 0, opacity: 0 } : false}
          animate={bloom ? { scale: 1, opacity: 1 } : undefined}
          transition={
            bloom ? { ...STIPPLE_SPRING, delay: delay + 0.68 + i * 0.02 } : undefined
          }
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      ))}
    </g>
  )
}

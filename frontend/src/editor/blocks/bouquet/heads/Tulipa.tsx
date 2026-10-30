/**
 * Tulip head — 3/4 cup of layered tepals: a back hint, two flanking outers
 * with outward-curling tips, inner tepals rising from a shaded mouth, a lit
 * front rim, green calyx and stem nub. Bloom: bud peel → open → sheen.
 */

import { motion } from 'framer-motion'
import type { JSX } from 'react'
import type { FlowerHeadProps } from './types'

const SPRING = { type: 'spring', stiffness: 310, damping: 18 } as const
const FADE = { duration: 0.3, ease: 'easeOut' } as const

/* Tepals hinge at the shared cup base; an invisible circle pins the
 * fill-box pivot to that joint so big rotations never drift. */
const BASE_Y = 5.6

const BACK_TEPAL =
  'M-0.2 4.6 C-1.9 2.2 -3.1 -1.8 -2.9 -5 L0.2 -9.5 L2.2 -6.3 C2.8 -3 2.2 0.9 0.9 4.4 Z'
const LEFT_TEPAL =
  'M0 5.6 C-2.9 5.3 -5.3 2.7 -5.8 -0.7 C-6.2 -3.4 -6 -5.3 -5.85 -6.6 L-6.2 -8.1 L-5.1 -6.7 C-3.5 -4.8 -1.9 -2.9 -1 -0.7 C-0.5 0.8 -0.3 3.2 0 5.6 Z'
const LEFT_CREASE =
  'M-4.8 -6.1 C-3.3 -4.4 -1.9 -2.8 -1.15 -0.75 C-0.65 0.75 -0.45 3.1 -0.25 5.1'
const RIGHT_TEPAL =
  'M0 5.6 C2.9 5.3 5.3 2.7 5.8 -0.7 C6.2 -3.5 6.1 -5.6 5.7 -7.2 L6.3 -8.7 L5 -7.3 C3.4 -5.3 1.7 -3.1 0.9 -0.8 C0.4 0.8 0.3 3.2 0 5.6 Z'
const RIGHT_CREASE =
  'M4.7 -6.7 C3.2 -5 1.7 -3.1 1 -0.95 C0.55 0.7 0.4 3.1 0.3 5.2'

const MOUTH = 'M-4.7 -5.6 C-2.3 -7.4 2.9 -7.7 4.9 -6.2 C3.1 -4.4 -2.3 -4.1 -4.7 -5.6 Z'

const INNER_LEFT =
  'M-3.6 -4.2 C-4 -5.5 -3.8 -6.8 -3 -7.9 L-1.9 -6.6 C-1.6 -5.5 -1.8 -4.7 -2.2 -4.1 Z'
const INNER_CENTER =
  'M-0.9 -4.3 C-1.3 -5.8 -1 -7.4 0.2 -8.7 L1.5 -7.1 C1.7 -5.8 1.5 -4.9 1.2 -4.2 Z'
const INNER_RIGHT =
  'M2.2 -4.3 C2.1 -5.6 2.4 -6.9 3.3 -7.8 L4.2 -6.3 C4.1 -5.3 3.7 -4.6 3.4 -4.2 Z'

const FRONT_LIP =
  'M-4.7 -5.6 C-2.4 -4 2.9 -4 4.9 -6.2 L4.3 -5 C2.6 -3.3 -2.2 -3.2 -4 -4.8 Z'

const STEM_NUB =
  'M-0.55 7.5 C-0.62 8.5 -0.58 9.3 -0.42 9.8 L0.5 9.8 C0.62 9.2 0.6 8.4 0.55 7.5 Z'
const CALYX_COLLAR =
  'M-1.9 4.9 C-2.2 6 -2 7.1 -1.1 8 L1.3 8 C2.1 7.1 2.3 6 1.9 4.9 C1 5.7 -1 5.7 -1.9 4.9 Z'

/* Sepals are authored joint-local (origin at the hinge) pointing down and
 * outward — their closed-bud pose is a big inverse rotation about (0,0). */
const SEPAL_LEFT =
  'M0.15 -0.1 C-1.05 -0.15 -2.5 0.45 -3.4 1.65 C-3.95 2.45 -4.25 3.3 -4.3 4.1 L-2.75 4.3 C-2.05 2.9 -0.95 1.75 0.45 1.15 Z'
const SEPAL_RIGHT =
  'M-0.15 -0.1 C1.05 -0.15 2.5 0.45 3.4 1.65 C3.95 2.45 4.25 3.3 4.3 4.1 L2.75 4.3 C2.05 2.9 0.95 1.75 -0.45 1.15 Z'
const SEPAL_CENTER =
  'M0.1 -0.1 C-1 0.6 -1.7 1.7 -1.8 3 C-1.9 3.9 -1.6 4.7 -1 5.3 L0.4 4.9 C1.2 3.6 1.4 2.4 1.2 1.3 C1.1 0.7 0.7 0.2 0.1 -0.1 Z'

const ORIGIN = { transformBox: 'fill-box', transformOrigin: '50% 50%' } as const

interface InnerTepalDef {
  d: string
  px: number
  py: number
  at: number
}
const INNER_TEPALS: InnerTepalDef[] = [
  { d: INNER_LEFT, px: -2.6, py: -4.2, at: 0.54 },
  { d: INNER_CENTER, px: 0.25, py: -4.3, at: 0.6 },
  { d: INNER_RIGHT, px: 3.1, py: -4.3, at: 0.66 },
]

interface SepalDef {
  d: string
  x: number
  y: number
  closed: number
  at: number
  fill: string
}
const SEPALS: SepalDef[] = [
  { d: SEPAL_CENTER, x: 0.05, y: 5.3, closed: 172, at: 0.04, fill: '#2c5e38' },
  { d: SEPAL_LEFT, x: -0.55, y: 5.0, closed: 100, at: 0.11, fill: '#3e8a4e' },
  { d: SEPAL_RIGHT, x: 0.65, y: 5.1, closed: -82, at: 0.17, fill: '#3e8a4e' },
]

export function TulipaHead({ ramp, gid, bloom, delay }: FlowerHeadProps): JSX.Element {
  const at = (offset: number) => delay + offset

  return (
    <g>
      <defs>
        <linearGradient id={`${gid}-petal`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.l} />
          <stop offset="0.55" stopColor={ramp.m} />
          <stop offset="1" stopColor={ramp.d} />
        </linearGradient>
        <linearGradient id={`${gid}-back`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.d} />
          <stop offset="1" stopColor={ramp.o} />
        </linearGradient>
        <linearGradient id={`${gid}-inner`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.l} />
          <stop offset="1" stopColor={ramp.d} />
        </linearGradient>
        <linearGradient id={`${gid}-mouth`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.o} />
          <stop offset="1" stopColor={ramp.d} />
        </linearGradient>
        <linearGradient id={`${gid}-lip`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.l} />
          <stop offset="1" stopColor={ramp.m} />
        </linearGradient>
      </defs>

      <path d={STEM_NUB} fill="#3e8a4e" stroke="#2c5e38" strokeWidth={0.25} />

      <motion.g
        initial={bloom ? { rotate: -3, y: 1.6, scale: 0.6 } : false}
        animate={bloom ? { rotate: 0, y: 0, scale: 1 } : undefined}
        transition={bloom ? { ...SPRING, delay: at(0.28) } : undefined}
        style={ORIGIN}
      >
        <circle cy={4.6} r={15} fill="none" />
        <path
          d={BACK_TEPAL}
          fill={`url(#${gid}-back)`}
          stroke={ramp.o}
          strokeWidth={0.3}
        />
      </motion.g>

      <motion.g
        initial={bloom ? { rotate: 11, y: 1.4, scale: 0.62 } : false}
        animate={bloom ? { rotate: 0, y: 0, scale: 1 } : undefined}
        transition={bloom ? { ...SPRING, delay: at(0.34) } : undefined}
        style={ORIGIN}
      >
        <circle cy={BASE_Y} r={16} fill="none" />
        <path
          d={LEFT_TEPAL}
          fill={`url(#${gid}-petal)`}
          stroke={ramp.o}
          strokeWidth={0.35}
        />
        <path
          d={LEFT_CREASE}
          fill="none"
          stroke={ramp.d}
          strokeWidth={0.3}
          strokeLinecap="round"
          opacity={0.35}
        />
      </motion.g>

      <motion.g
        initial={bloom ? { rotate: -11, y: 1.4, scale: 0.62 } : false}
        animate={bloom ? { rotate: 0, y: 0, scale: 1 } : undefined}
        transition={bloom ? { ...SPRING, delay: at(0.4) } : undefined}
        style={ORIGIN}
      >
        <circle cy={BASE_Y} r={16} fill="none" />
        <path
          d={RIGHT_TEPAL}
          fill={`url(#${gid}-petal)`}
          stroke={ramp.o}
          strokeWidth={0.35}
        />
        <path
          d={RIGHT_CREASE}
          fill="none"
          stroke={ramp.d}
          strokeWidth={0.3}
          strokeLinecap="round"
          opacity={0.35}
        />
      </motion.g>

      <motion.path
        d={MOUTH}
        fill={`url(#${gid}-mouth)`}
        initial={bloom ? { opacity: 0 } : false}
        animate={bloom ? { opacity: 1 } : undefined}
        transition={bloom ? { ...FADE, delay: at(0.5) } : undefined}
      />

      {INNER_TEPALS.map((tp, i) => (
        <motion.g
          key={i}
          initial={bloom ? { scale: 0.3, opacity: 0, y: 1 } : false}
          animate={bloom ? { scale: 1, opacity: 1, y: 0 } : undefined}
          transition={bloom ? { ...SPRING, delay: at(tp.at) } : undefined}
          style={ORIGIN}
        >
          <circle cx={tp.px} cy={tp.py} r={5.5} fill="none" />
          <path
            d={tp.d}
            fill={`url(#${gid}-inner)`}
            stroke={ramp.o}
            strokeWidth={0.25}
          />
        </motion.g>
      ))}

      <motion.path
        d={FRONT_LIP}
        fill={`url(#${gid}-lip)`}
        stroke={ramp.o}
        strokeWidth={0.22}
        initial={bloom ? { opacity: 0 } : false}
        animate={bloom ? { opacity: 1 } : undefined}
        transition={bloom ? { ...FADE, delay: at(0.7) } : undefined}
      />

      <motion.g
        initial={bloom ? { opacity: 0 } : false}
        animate={bloom ? { opacity: 1 } : undefined}
        transition={bloom ? { ...FADE, delay: at(0.8) } : undefined}
      >
        <path
          d="M-4.9 -6 C-5.3 -3.7 -5.2 -1.3 -4.3 1.3"
          fill="none"
          stroke={ramp.h}
          strokeWidth={0.6}
          strokeLinecap="round"
          opacity={0.5}
        />
        <path
          d="M4.5 -6.6 C4.9 -4.2 4.8 -1.7 3.8 1"
          fill="none"
          stroke={ramp.h}
          strokeWidth={0.6}
          strokeLinecap="round"
          opacity={0.5}
        />
        <path
          d="M0.2 -7.9 C0.4 -6.6 0.5 -5.6 0.4 -4.7"
          fill="none"
          stroke={ramp.h}
          strokeWidth={0.4}
          strokeLinecap="round"
          opacity={0.45}
        />
        <path
          d="M-4 -4.9 C-2.2 -3.7 2.2 -3.7 4.1 -5.2"
          fill="none"
          stroke={ramp.h}
          strokeWidth={0.5}
          strokeLinecap="round"
          opacity={0.55}
        />
      </motion.g>

      <path d={CALYX_COLLAR} fill="#2c5e38" />

      {SEPALS.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y})`}>
          <motion.g
            initial={bloom ? { rotate: s.closed } : false}
            animate={bloom ? { rotate: 0 } : undefined}
            transition={bloom ? { ...SPRING, delay: at(s.at) } : undefined}
            style={ORIGIN}
          >
            <circle r={7} fill="none" />
            <path d={s.d} fill={s.fill} stroke="#2c5e38" strokeWidth={0.28} />
          </motion.g>
        </g>
      ))}
    </g>
  )
}

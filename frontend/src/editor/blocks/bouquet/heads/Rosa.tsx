/**
 * Face-on rose head in 3/4 bloom: layered guard petals, a swirled inner
 * whorl and a self-drawing spiral over a peeking calyx star.
 */

import { motion } from 'framer-motion'
import type { JSX } from 'react'
import type { FlowerHeadProps } from './types'

const SPRING = { type: 'spring', stiffness: 310, damping: 18 } as const

const CALYX = '#2c5e38'
const CALYX_LIT = '#3e8a4e'

const OUTER_A =
  'M-1.7 3.3 C-5.6 3.0 -8.6 0.4 -8.6 -3.0 C-8.6 -6.4 -6.6 -8.9 -4.0 -9.2 C-2.2 -9.4 -1.0 -8.6 0.6 -9.3 C2.8 -10.3 5.6 -9.4 6.9 -7.1 C8.2 -4.9 7.7 -1.3 5.3 0.7 C3.7 2.0 1.2 3.0 -1.7 3.3 Z'
const OUTER_B =
  'M1.7 3.3 C5.4 2.8 8.4 0.2 8.5 -3.2 C8.6 -6.2 6.4 -8.7 3.9 -9.1 C2.2 -9.4 0.9 -8.5 -0.8 -9.2 C-3.1 -10.2 -5.8 -9.2 -7.0 -6.9 C-8.1 -4.7 -7.6 -1.2 -5.2 0.8 C-3.6 2.0 -1.1 3.0 1.7 3.3 Z'
const INNER =
  'M-1.2 2.4 C-4.1 2.2 -6.2 0.1 -6.3 -2.4 C-6.4 -4.8 -4.7 -6.7 -2.6 -7.0 C-1.4 -7.2 -0.5 -6.5 0.7 -7.1 C2.2 -7.9 4.4 -7.2 5.2 -5.3 C6.0 -3.4 5.5 -0.8 3.8 0.6 C2.7 1.5 0.9 2.2 -1.2 2.4 Z'
const SPIRAL =
  'M2.6 -0.8 C2.4 -2.2 1.1 -3.2 -0.5 -3.0 C-2.3 -2.8 -3.3 -1.2 -3.0 0.5 C-2.7 2.0 -1.2 3.0 0.4 2.7 C1.8 2.4 2.6 1.3 2.3 0.0 C2.0 -1.1 0.9 -1.8 -0.2 -1.5 C-1.2 -1.2 -1.6 -0.2 -1.2 0.6 C-0.9 1.2 -0.2 1.3 0.3 1.0 C0.6 0.8 0.7 0.4 0.6 0.1'
const RIM = 'M-6.9 -5.2 C-6.5 -6.8 -5.7 -7.9 -4.6 -8.4'
const CUP_HI = 'M-2.3 -1.9 C-1.5 -2.5 -0.6 -2.7 0.3 -2.5'
const STAR =
  'M0 4.4 L1.5 6.4 L4.1 6.6 L2.2 8.4 L0.8 7.3 L0 8.9 L-0.8 7.3 L-2.2 8.4 L-4.1 6.6 L-1.5 6.4 Z'
const SEPAL_L = 'M-4.6 4.4 L-7.6 6.9 L-4.1 6.3 Z'
const SEPAL_R = 'M4.6 4.4 L7.6 6.9 L4.1 6.3 Z'

const OUTER_ANGLES = [-6, 68, 141, 213, 285]
const INNER_ANGLES = [32, 106, 178, 250, 322]

export function RosaHead({ ramp, gid, bloom, delay }: FlowerHeadProps): JSX.Element {
  return (
    <g>
      <defs>
        <linearGradient id={`${gid}-p`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={ramp.l} />
          <stop offset="0.55" stopColor={ramp.m} />
          <stop offset="1" stopColor={ramp.d} />
        </linearGradient>
      </defs>
      <motion.g
        initial={bloom ? { scale: 0.25 } : false}
        animate={bloom ? { scale: 1 } : undefined}
        transition={bloom ? { ...SPRING, damping: 20, delay } : undefined}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        <g transform="scale(0.96)">
          <path d={SEPAL_L} fill={CALYX} />
          <path d={SEPAL_R} fill={CALYX} />
          {OUTER_ANGLES.map((a, i) => (
            <g key={a} transform={`rotate(${a})`}>
              <motion.g
                initial={bloom ? { rotate: -32, scale: 0.6 } : false}
                animate={bloom ? { rotate: 0, scale: 1 } : undefined}
                transition={bloom ? { ...SPRING, delay: delay + 0.06 + i * 0.045 } : undefined}
                style={{ transformBox: 'fill-box', transformOrigin: '50% 92%' }}
              >
                <path
                  d={i % 2 === 0 ? OUTER_A : OUTER_B}
                  fill={`url(#${gid}-p)`}
                  stroke={ramp.o}
                  strokeWidth={0.3}
                />
                <path
                  d={RIM}
                  fill="none"
                  stroke={ramp.h}
                  strokeWidth={0.5}
                  strokeLinecap="round"
                  opacity={0.75}
                />
              </motion.g>
            </g>
          ))}
          {INNER_ANGLES.map((a, i) => (
            <g key={a} transform={`rotate(${a})`}>
              <motion.path
                d={INNER}
                fill={`url(#${gid}-p)`}
                stroke={ramp.o}
                strokeWidth={0.28}
                initial={bloom ? { rotate: -50, scale: 0.45 } : false}
                animate={bloom ? { rotate: 0, scale: 1 } : undefined}
                transition={bloom ? { ...SPRING, delay: delay + 0.2 + i * 0.04 } : undefined}
                style={{ transformBox: 'fill-box', transformOrigin: '50% 90%' }}
              />
            </g>
          ))}
          <motion.g
            initial={bloom ? { scale: 0 } : false}
            animate={bloom ? { scale: 1 } : undefined}
            transition={bloom ? { ...SPRING, delay: delay + 0.38 } : undefined}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          >
            <ellipse cx={0.1} cy={0.5} rx={3.8} ry={3.3} fill={ramp.d} opacity={0.45} />
            <circle cy={-0.2} r={3.4} fill={ramp.l} stroke={ramp.o} strokeWidth={0.3} />
            <path
              d={CUP_HI}
              fill="none"
              stroke={ramp.h}
              strokeWidth={0.45}
              strokeLinecap="round"
              opacity={0.8}
            />
            <circle cx={0.55} cy={0.1} r={0.6} fill={ramp.d} />
          </motion.g>
          <motion.path
            d={SPIRAL}
            fill="none"
            stroke={ramp.d}
            strokeWidth={0.55}
            strokeLinecap="round"
            initial={bloom ? { pathLength: 0, opacity: 0 } : false}
            animate={bloom ? { pathLength: 1, opacity: 1 } : undefined}
            transition={bloom ? { duration: 0.45, delay: delay + 0.48, ease: 'easeOut' } : undefined}
          />
        </g>
      </motion.g>
      <motion.g
        initial={bloom ? { scale: 0 } : false}
        animate={bloom ? { scale: 1 } : undefined}
        transition={bloom ? { ...SPRING, delay: delay + 0.62 } : undefined}
        style={{ transformBox: 'fill-box', transformOrigin: '50% 8%' }}
      >
        <path d={STAR} fill={CALYX} />
        <path
          d="M0 5.2 L0 8.2 M-1.6 6.5 L-2.9 7.3 M1.6 6.5 L2.9 7.3"
          fill="none"
          stroke={CALYX_LIT}
          strokeWidth={0.45}
          strokeLinecap="round"
          opacity={0.8}
        />
      </motion.g>
    </g>
  )
}

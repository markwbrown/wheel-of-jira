import type { ReactNode } from 'react'
import { segmentColor } from '../lib/wheel-math'

/* ------------------------------------------------------------------ artwork
   Pure SVG groups, usable both inside the prize card's own <svg> wrappers and
   nested into the wheel's themed wedges. */

function PalmArt({ flip = false }: { flip?: boolean }) {
  return (
    <g fill="#0e3a34" transform={flip ? 'scale(-1,1) translate(-100,0)' : undefined}>
      <path d="M52 120 C50 92 48 72 43 52 L53 49 C59 72 59 96 61 120 Z" />
      <path d="M48 52 C30 42 13 42 2 52 C15 30 38 32 49 45 Z" />
      <path d="M48 50 C35 31 19 24 4 28 C21 12 43 23 51 42 Z" />
      <path d="M49 48 C47 27 37 13 23 8 C43 6 55 25 53 44 Z" />
      <path d="M51 47 C58 27 72 16 88 18 C72 4 53 18 48 40 Z" />
      <path d="M53 49 C69 37 85 37 97 47 C83 27 60 29 50 44 Z" />
      <circle cx="43" cy="54" r="4.5" />
      <circle cx="52" cy="57" r="4.5" />
    </g>
  )
}

function CarArt() {
  return (
    <>
      <g fill="#171238">
        <path d="M14 58 C18 44 34 41 56 39 C70 24 94 19 118 23 C136 26 147 33 155 40 C172 42 184 47 187 58 L184 64 H170 a15 15 0 0 0 -30 0 H74 a15 15 0 0 0 -30 0 H16 Z" />
        <circle cx="59" cy="64" r="11" />
        <circle cx="155" cy="64" r="11" />
      </g>
      <circle cx="59" cy="64" r="5" fill="#b9c0cc" />
      <circle cx="155" cy="64" r="5" fill="#b9c0cc" />
      <path d="M74 39 C86 28 104 25 118 27 L124 39 Z" fill="#b9c0cc" opacity="0.85" />
    </>
  )
}

function SailboatArt() {
  return (
    <>
      <g fill="#fdfaf3">
        <path d="M58 6 L58 66 L22 66 Z" opacity="0.95" />
        <path d="M64 18 L64 66 L92 66 Z" opacity="0.8" />
        <path d="M16 72 H100 L88 88 H30 Z" />
      </g>
      <g stroke="#fdfaf3" strokeWidth="3" fill="none" opacity="0.7">
        <path d="M2 98 Q12 92 22 98 T42 98 T62 98 T82 98 T102 98 T118 98" />
      </g>
    </>
  )
}

function GiftsArt() {
  return (
    <>
      <g fill="#171238">
        <rect x="8" y="38" width="52" height="46" rx="3" />
        <rect x="4" y="28" width="60" height="14" rx="3" />
        <rect x="74" y="52" width="42" height="34" rx="3" opacity="0.85" />
        <rect x="70" y="43" width="50" height="12" rx="3" opacity="0.85" />
      </g>
      <g fill="#ffd23f">
        <rect x="30" y="28" width="8" height="56" />
        <rect x="91" y="43" width="7" height="43" opacity="0.9" />
        <path d="M34 26 C24 12 12 16 16 24 C19 30 28 28 34 26 Z" />
        <path d="M34 26 C44 12 56 16 52 24 C49 30 40 28 34 26 Z" />
      </g>
    </>
  )
}

const STAR = 'M0 -14 L3 -3 L14 0 L3 3 L0 14 L-3 3 L-14 0 L-3 -3 Z'

function SparklesArt() {
  return (
    <g fill="#ffd23f">
      <path d={STAR} transform="translate(30 40)" />
      <path d={STAR} transform="translate(168 30) scale(0.7)" />
      <path d={STAR} transform="translate(150 105) scale(0.9)" />
      <path d={STAR} transform="translate(48 110) scale(0.55)" />
      <path d={STAR} transform="translate(100 20) scale(0.45)" />
    </g>
  )
}

function TrainArt() {
  return (
    <>
      <g fill="#171238">
        <rect x="18" y="26" width="60" height="34" rx="5" />
        <rect x="70" y="12" width="26" height="48" rx="4" />
        <rect x="96" y="38" width="44" height="22" rx="3" />
        <rect x="146" y="38" width="40" height="22" rx="3" opacity="0.85" />
        <circle cx="36" cy="64" r="9" />
        <circle cx="62" cy="64" r="9" />
        <circle cx="110" cy="64" r="7" />
        <circle cx="128" cy="64" r="7" />
        <circle cx="158" cy="64" r="7" />
        <circle cx="176" cy="64" r="7" />
        <rect x="26" y="8" width="12" height="20" rx="2" />
      </g>
      <g fill="#fdfaf3" opacity="0.7">
        <circle cx="24" cy="6" r="5" />
        <circle cx="14" cy="0" r="7" />
      </g>
    </>
  )
}

function QuestionArt() {
  return (
    <g fill="#fdfaf3" fontFamily="var(--font-display)">
      <text x="30" y="46" fontSize="40" opacity="0.55" transform="rotate(-12 30 46)">?</text>
      <text x="62" y="80" fontSize="28" opacity="0.4" transform="rotate(10 62 80)">?</text>
    </g>
  )
}

/* ------------------------------------------------------------------ themes */

export interface PrizeTheme {
  id: string
  fg: 'ink' | 'light'
  /** CSS background for the prize card face. */
  background: string
  /** Same gradient as SVG stops, hub (0) → rim (1), for the wheel wedge. */
  stops: Array<[number, string]>
  /** Card scenery (absolutely positioned, HTML). */
  cardDecor?: ReactNode
  /** Wedge scenery: SVG content in a viewBox, drawn near the wedge's rim. */
  wedgeDecor?: { viewBox: string; aspect: number; content: ReactNode }
}

/**
 * Themed prize wedges modeled on the show's real wedges — trips, A New Car,
 * boats, the Million-Dollar Wedge, Gift Tag, Mystery Wedge, and the Express.
 * Scenery only: the card never claims you won the prize. These render both
 * as wedges ON the wheel and as the landed prize card, so what you land on
 * is what you get.
 */
export const THEMES: PrizeTheme[] = [
  {
    id: 'hawaii',
    fg: 'ink',
    background:
      'linear-gradient(180deg, #00b5cc 0%, #7fdcd2 30%, #ffd23f 55%, #ff8c42 78%, #e4507a 100%)',
    stops: [
      [0, '#00b5cc'],
      [0.3, '#7fdcd2'],
      [0.55, '#ffd23f'],
      [0.78, '#ff8c42'],
      [1, '#e4507a'],
    ],
    cardDecor: (
      <>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[10%] top-[22%] h-12 w-12 rounded-full bg-[#fff3b0] opacity-90 blur-[1px]"
        />
        <svg viewBox="0 0 100 120" className="pointer-events-none absolute -left-4 bottom-0 w-28 opacity-80" aria-hidden="true">
          <PalmArt />
        </svg>
        <svg viewBox="0 0 100 120" className="pointer-events-none absolute -right-4 bottom-0 w-24 opacity-70" aria-hidden="true">
          <PalmArt flip />
        </svg>
      </>
    ),
    wedgeDecor: {
      viewBox: '0 0 100 120',
      aspect: 1.2,
      content: (
        <>
          <circle cx="78" cy="24" r="14" fill="#fff3b0" opacity="0.9" />
          <PalmArt />
        </>
      ),
    },
  },
  {
    id: 'car',
    fg: 'ink',
    background: 'linear-gradient(180deg, #f4f6fb 0%, #d5dae4 55%, #9aa3b5 100%)',
    stops: [
      [0, '#f4f6fb'],
      [0.55, '#d5dae4'],
      [1, '#9aa3b5'],
    ],
    cardDecor: (
      <svg viewBox="0 0 200 84" className="pointer-events-none absolute bottom-2 left-1/2 w-44 -translate-x-1/2 opacity-90" aria-hidden="true">
        <CarArt />
      </svg>
    ),
    wedgeDecor: { viewBox: '0 0 200 84', aspect: 0.42, content: <CarArt /> },
  },
  {
    id: 'boat',
    fg: 'light',
    background: 'linear-gradient(180deg, #0072ce 0%, #0093cf 55%, #00b5cc 100%)',
    stops: [
      [0, '#0072ce'],
      [0.55, '#0093cf'],
      [1, '#00b5cc'],
    ],
    cardDecor: (
      <svg viewBox="0 0 120 110" className="pointer-events-none absolute bottom-0 left-1/2 w-32 -translate-x-1/2 opacity-60" aria-hidden="true">
        <SailboatArt />
      </svg>
    ),
    wedgeDecor: { viewBox: '0 0 120 110', aspect: 0.92, content: <SailboatArt /> },
  },
  {
    id: 'million',
    fg: 'light',
    background: 'linear-gradient(180deg, #04321f 0%, #0a5c38 60%, #04321f 100%)',
    stops: [
      [0, '#04321f'],
      [0.6, '#0a5c38'],
      [1, '#04321f'],
    ],
    cardDecor: (
      <svg viewBox="0 0 200 140" className="pointer-events-none absolute inset-x-0 top-6 w-full opacity-70" aria-hidden="true">
        <SparklesArt />
      </svg>
    ),
    wedgeDecor: { viewBox: '0 0 200 140', aspect: 0.7, content: <SparklesArt /> },
  },
  {
    id: 'gift-tag',
    fg: 'light',
    background: 'linear-gradient(180deg, #0091d4 0%, #0072ce 100%)',
    stops: [
      [0, '#0091d4'],
      [1, '#0072ce'],
    ],
    cardDecor: (
      <svg viewBox="0 0 140 90" className="pointer-events-none absolute bottom-0 left-1/2 w-36 -translate-x-1/2 opacity-70" aria-hidden="true">
        <GiftsArt />
      </svg>
    ),
    wedgeDecor: { viewBox: '0 0 140 90', aspect: 0.64, content: <GiftsArt /> },
  },
  {
    id: 'mystery',
    fg: 'light',
    background: 'linear-gradient(180deg, #7b2d8e 0%, #551f63 100%)',
    stops: [
      [0, '#7b2d8e'],
      [1, '#551f63'],
    ],
    cardDecor: (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 select-none font-display text-tile">
        <span className="absolute left-[6%] top-[14%] text-6xl opacity-25 [transform:rotate(-14deg)]">?</span>
        <span className="absolute right-[8%] top-[30%] text-5xl opacity-20 [transform:rotate(12deg)]">?</span>
        <span className="absolute bottom-[8%] left-[16%] text-7xl opacity-15 [transform:rotate(8deg)]">?</span>
        <span className="absolute bottom-[20%] right-[14%] text-4xl opacity-25 [transform:rotate(-9deg)]">?</span>
      </div>
    ),
    wedgeDecor: { viewBox: '0 0 100 100', aspect: 1, content: <QuestionArt /> },
  },
  {
    id: 'express',
    fg: 'light',
    background: 'linear-gradient(180deg, #2b2f77 0%, #171238 100%)',
    stops: [
      [0, '#2b2f77'],
      [1, '#171238'],
    ],
    cardDecor: (
      <svg viewBox="0 0 200 80" className="pointer-events-none absolute bottom-2 left-1/2 w-44 -translate-x-1/2 opacity-80" aria-hidden="true">
        <TrainArt />
      </svg>
    ),
    wedgeDecor: { viewBox: '0 0 200 80', aspect: 0.4, content: <TrainArt /> },
  },
]

/** Which theme (if any) a wedge index carries — every fourth wedge. */
export function themeFor(index: number): PrizeTheme | null {
  if (index % 4 !== 3) return null
  return THEMES[Math.floor(index / 4) % THEMES.length]
}

/* -------------------------------------------------------------------- cards */

export interface PrizeCard {
  fg: 'ink' | 'light'
  background: string
  decor?: ReactNode
}

const YELLOW = '#ffd100'

/**
 * The wedge you land on picks the card: themed wedges pay their themed card,
 * every other wedge pays a plain card in that wedge's own color.
 */
export function prizeFor(winnerIndex: number, wedgeCount: number): PrizeCard {
  const theme = themeFor(winnerIndex)
  if (theme) {
    return { fg: theme.fg, background: theme.background, decor: theme.cardDecor }
  }
  const color = segmentColor(winnerIndex, wedgeCount)
  return { fg: color === YELLOW ? 'ink' : 'light', background: color }
}

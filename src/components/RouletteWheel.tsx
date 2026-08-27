import type { TransitionEvent } from 'react'
import {
  CX,
  CY,
  R,
  WHEEL_SIZE,
  bulbPositions,
  centeredSegmentPath,
  labelPlacement,
  labelTier,
  midAngle,
  segmentColor,
  segmentPath,
} from '../lib/wheel-math'
import { truncate } from '../lib/adf'
import { THEMES, themeFor } from './prizes'
import type { JiraIssue } from '../types/jira'

function labelFor(issue: JiraIssue, count: number): string {
  const tier = labelTier(count)
  if (tier === 'none') return ''
  if (tier === 'key') return issue.key
  const budget = count <= 8 ? 32 : count <= 16 ? 26 : 20
  return truncate(`${issue.key} · ${issue.fields.summary}`, budget)
}

function labelFontSize(count: number): number {
  if (count <= 8) return 13
  if (count <= 16) return 11.5
  if (count <= 24) return 10
  if (count <= 40) return 9.5
  return 8
}

export interface RouletteWheelProps {
  issues: JiraIssue[]
  rotation: number
  spinning: boolean
  spinSeconds: number
  winnerIndex: number | null
  spinDisabled: boolean
  onSpin: () => void
  onSpinEnd: () => void
}

export function RouletteWheel({
  issues,
  rotation,
  spinning,
  spinSeconds,
  winnerIndex,
  spinDisabled,
  onSpin,
  onSpinEnd,
}: RouletteWheelProps) {
  const count = issues.length
  const fontSize = labelFontSize(count)
  const landed = winnerIndex !== null && !spinning

  const handleTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && e.propertyName === 'transform') onSpinEnd()
  }

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[560px] select-none">
      <div
        className="h-full w-full"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: spinning
            ? `transform ${spinSeconds}s cubic-bezier(0.12, 0, 0.05, 1)`
            : undefined,
        }}
        onTransitionEnd={handleTransitionEnd}
      >
        <svg viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`} className="h-full w-full">
          <defs>
            <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#f4f6fb" />
              <stop offset="45%" stopColor="#9aa3b5" />
              <stop offset="60%" stopColor="#e7ebf4" />
              <stop offset="100%" stopColor="#7d8598" />
            </linearGradient>
            {/* hub→rim gradients for themed prize wedges, matching their cards */}
            {THEMES.map((theme) => (
              <linearGradient
                key={theme.id}
                id={`wedge-${theme.id}`}
                gradientUnits="userSpaceOnUse"
                x1={CX}
                y1={CY}
                x2={CX}
                y2={CY - R}
              >
                {theme.stops.map(([offset, color]) => (
                  <stop key={offset} offset={offset} stopColor={color} />
                ))}
              </linearGradient>
            ))}
            {count > 1 && (
              <clipPath id="wedge-clip">
                <path d={centeredSegmentPath(count)} />
              </clipPath>
            )}
          </defs>

          {/* chrome outer rim, marquee band, gold inner ring */}
          <circle cx={CX} cy={CY} r={248} fill="none" stroke="url(#chrome)" strokeWidth={4} />
          <circle cx={CX} cy={CY} r={239} fill="none" stroke="#0c073d" strokeWidth={15} />
          <circle cx={CX} cy={CY} r={231} fill="none" stroke="#ffd23f" strokeWidth={4} />
          <circle cx={CX} cy={CY} r={R} fill="#171238" />

          <g className={spinning ? 'bulbs-spinning' : undefined}>
            {bulbPositions().map(([x, y], i) => (
              <circle
                key={i}
                cx={x}
                cy={y}
                r={4}
                fill={landed ? '#fff6cf' : '#ffe9a3'}
                style={{ filter: 'drop-shadow(0 0 3px rgba(255,220,120,0.9))' }}
              />
            ))}
          </g>

          {count === 1 ? (
            <circle cx={CX} cy={CY} r={R} fill={segmentColor(0, 1)} />
          ) : (
            issues.map((issue, i) => {
              const isWinner = landed && i === winnerIndex
              const dimmed = landed && i !== winnerIndex
              const theme = themeFor(i)
              if (theme) {
                // themed prize wedge: drawn at 12 o'clock and rotated into
                // place so its hub→rim gradient and scenery sit "in
                // perspective" on the wheel, exactly matching its card
                const wedgeWidth = (2 * Math.PI * R) / count
                const decorW = Math.max(24, Math.min(70, wedgeWidth * 0.95))
                const decor = theme.wedgeDecor
                return (
                  <g
                    key={issue.id}
                    transform={`rotate(${midAngle(i, count)} ${CX} ${CY})`}
                    opacity={dimmed ? 0.25 : 1}
                    className={isWinner ? 'winner-glow' : undefined}
                  >
                    <path
                      d={centeredSegmentPath(count)}
                      fill={`url(#wedge-${theme.id})`}
                      stroke={isWinner ? '#ffd23f' : '#fdfaf3'}
                      strokeWidth={isWinner ? 4 : 1.5}
                      strokeOpacity={isWinner ? 1 : 0.9}
                    >
                      <title>{`${issue.key} — ${issue.fields.summary}`}</title>
                    </path>
                    {decor && (
                      <g clipPath="url(#wedge-clip)">
                        <svg
                          x={CX - decorW / 2}
                          y={CY - R + 8}
                          width={decorW}
                          height={decorW * decor.aspect}
                          viewBox={decor.viewBox}
                          overflow="visible"
                        >
                          {decor.content}
                        </svg>
                      </g>
                    )}
                  </g>
                )
              }
              return (
                <path
                  key={issue.id}
                  d={segmentPath(i, count)}
                  fill={segmentColor(i, count)}
                  stroke={isWinner ? '#ffd23f' : '#fdfaf3'}
                  strokeWidth={isWinner ? 4 : 1.5}
                  strokeOpacity={isWinner ? 1 : 0.9}
                  fillOpacity={dimmed ? 0.25 : 1}
                  className={isWinner ? 'winner-glow' : undefined}
                >
                  <title>{`${issue.key} — ${issue.fields.summary}`}</title>
                </path>
              )
            })
          )}

          {labelTier(count) !== 'none' &&
            issues.map((issue, i) => {
              if (count === 1) {
                return (
                  <text
                    key={issue.id}
                    x={CX}
                    y={CY - 60}
                    textAnchor="middle"
                    fill="#ffffff"
                    stroke="rgba(0,0,0,0.5)"
                    strokeWidth={2.5}
                    paintOrder="stroke"
                    fontSize={15}
                    fontFamily="var(--font-wedge)"
                    fontWeight={600}
                  >
                    {issue.key}
                  </text>
                )
              }
              const { x, y, rotate } = labelPlacement(i, count)
              const dimmed = landed && i !== winnerIndex
              return (
                <text
                  key={issue.id}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${rotate} ${x} ${y})`}
                  fill="#ffffff"
                  stroke="rgba(0,0,0,0.5)"
                  strokeWidth={2.5}
                  paintOrder="stroke"
                  fillOpacity={dimmed ? 0.3 : 1}
                  strokeOpacity={dimmed ? 0.15 : 1}
                  fontSize={fontSize}
                  fontFamily="var(--font-wedge)"
                  fontWeight={600}
                  letterSpacing="0.04em"
                  pointerEvents="none"
                >
                  {labelFor(issue, count)}
                </text>
              )
            })}
        </svg>
      </div>

      {/* the flapper, fixed at 12 o'clock */}
      <div className="pointer-events-none absolute -top-3 left-1/2 z-10 -translate-x-1/2 drop-shadow-[0_3px_4px_rgba(0,0,0,0.5)]">
        <svg width="40" height="44" viewBox="0 0 40 44">
          <path
            d="M4 3 H36 L20 36 Z"
            fill="#e4002b"
            stroke="#fdfaf3"
            strokeWidth={3}
            strokeLinejoin="round"
          />
          <circle cx="20" cy="9" r="3.5" fill="#fdfaf3" />
        </svg>
      </div>

      {/* hub doubles as the spin control */}
      <button
        type="button"
        onClick={onSpin}
        disabled={spinDisabled}
        className={
          'absolute left-1/2 top-1/2 z-10 aspect-square w-[26%] -translate-x-1/2 -translate-y-1/2 ' +
          'rounded-full border-4 border-tile font-display text-2xl tracking-wider text-ink ' +
          'shadow-[0_4px_14px_rgba(0,0,0,0.5),inset_0_-4px_10px_rgba(0,0,0,0.25)] ' +
          'transition-transform hover:enabled:scale-105 active:enabled:scale-95 ' +
          'disabled:cursor-not-allowed disabled:opacity-70'
        }
        style={{
          background:
            'radial-gradient(circle at 35% 30%, #ffe789 0%, #ffd23f 45%, #d99e00 100%)',
        }}
      >
        {spinning ? '···' : 'SPIN'}
      </button>
    </div>
  )
}

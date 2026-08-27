import { useEffect, useReducer, useRef } from 'react'
import { pickWinnerIndex, targetRotation } from '../lib/wheel-math'
import { playSfx, startSpinTicks } from '../lib/sound'
import type { JiraIssue } from '../types/jira'
import { EmptyState } from './EmptyState'
import { ErrorBanner } from './ErrorBanner'
import { RouletteWheel } from './RouletteWheel'
import { ISSUE_FETCH_CAP } from '../api/issues'

interface SpinState {
  phase: 'idle' | 'spinning' | 'landed'
  rotation: number
  winnerIndex: number | null
  snapshot: JiraIssue[] | null
}

type SpinAction =
  | { type: 'spin'; rotation: number; winnerIndex: number; snapshot: JiraIssue[] }
  | { type: 'landed' }
  | { type: 'reset' }

function spinReducer(state: SpinState, action: SpinAction): SpinState {
  switch (action.type) {
    case 'spin':
      return {
        phase: 'spinning',
        rotation: action.rotation,
        winnerIndex: action.winnerIndex,
        snapshot: action.snapshot,
      }
    case 'landed':
      return { ...state, phase: 'landed' }
    case 'reset':
      // keep the accumulated rotation so the wheel never jumps backwards
      return { ...state, phase: 'idle', winnerIndex: null, snapshot: null }
  }
}

export interface WheelPanelProps {
  issues: JiraIssue[]
  truncated: boolean
  approxTotal: number | undefined
  loading: boolean
  error: unknown
  onWinner: (issue: JiraIssue, winnerIndex: number, wedgeCount: number) => void
}

export function WheelPanel({
  issues,
  truncated,
  approxTotal,
  loading,
  error,
  onWinner,
}: WheelPanelProps) {
  const [spin, dispatch] = useReducer(spinReducer, {
    phase: 'idle',
    rotation: 0,
    winnerIndex: null,
    snapshot: null,
  })

  // new issue data invalidates a finished round (but never interrupts a live spin)
  const prevIssues = useRef(issues)
  useEffect(() => {
    if (prevIssues.current !== issues) {
      prevIssues.current = issues
      if (spin.phase !== 'spinning') dispatch({ type: 'reset' })
    }
  }, [issues, spin.phase])

  const wheelIssues = spin.snapshot ?? issues
  const count = wheelIssues.length

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const spinSeconds = prefersReducedMotion ? 0.6 : 4.5

  const handleSpin = () => {
    if (spin.phase === 'spinning' || issues.length === 0) return
    const winnerIndex = pickWinnerIndex(issues.length)
    const rotation = targetRotation(spin.rotation, winnerIndex, issues.length)
    startSpinTicks(spinSeconds, rotation - spin.rotation, issues.length)
    dispatch({ type: 'spin', rotation, winnerIndex, snapshot: issues })
  }

  const handleSpinEnd = () => {
    if (spin.phase !== 'spinning') return
    dispatch({ type: 'landed' })
    if (spin.winnerIndex !== null && spin.snapshot) {
      playSfx('ding', 0.5)
      onWinner(spin.snapshot[spin.winnerIndex], spin.winnerIndex, spin.snapshot.length)
    }
  }

  if (error != null) {
    return <ErrorBanner error={error} />
  }

  if (loading) {
    return (
      <div className="flex aspect-square w-full max-w-[560px] items-center justify-center justify-self-center">
        <p className="font-wedge text-sm font-semibold uppercase tracking-[0.3em] text-cloud">
          Loading the puzzle board…
        </p>
      </div>
    )
  }

  if (issues.length === 0 && spin.snapshot === null) {
    return <EmptyState />
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-cloud">
          <span className="font-wedge font-semibold text-tile">{count}</span>{' '}
          ticket{count === 1 ? '' : 's'} on the wheel
        </p>
        {truncated && (
          <p className="rounded-full border-2 border-gold/50 px-3 py-1 text-xs font-semibold text-gold">
            Showing the first {ISSUE_FETCH_CAP}
            {approxTotal != null ? ` of ~${approxTotal}` : ''} — narrow the
            filters for a fair wheel
          </p>
        )}
      </div>
      <RouletteWheel
        issues={wheelIssues}
        rotation={spin.rotation}
        spinning={spin.phase === 'spinning'}
        spinSeconds={spinSeconds}
        winnerIndex={spin.winnerIndex}
        spinDisabled={spin.phase === 'spinning' || issues.length === 0}
        onSpin={handleSpin}
        onSpinEnd={handleSpinEnd}
      />
    </div>
  )
}

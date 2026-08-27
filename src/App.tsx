import { useEffect, useReducer, useRef, useState } from 'react'
import { mockEnabled } from './api/mock'
import { isMuted, playSfx, setMuted, startShowOpen } from './lib/sound'
import { FilterBar } from './components/FilterBar'
import { SetupGuard } from './components/SetupGuard'
import { WheelPanel } from './components/WheelPanel'
import { WinnerCard } from './components/WinnerCard'
import { useIssues } from './hooks/useJira'
import { filtersReducer, initialFilters } from './lib/filters'
import type { JiraIssue } from './types/jira'

/** The title rendered as puzzle-board tiles: letters on white, gaps in green. */
function TitleTiles({ text }: { text: string }) {
  return (
    <div className="flex flex-wrap gap-1.5" aria-label={text} role="heading" aria-level={1}>
      {[...text].map((ch, i) =>
        ch === ' ' ? (
          <span
            key={i}
            className="h-11 w-7 rounded-[3px] bg-tile-green shadow-[inset_0_0_0_2px_rgba(0,0,0,0.25)] sm:h-14 sm:w-9"
          />
        ) : (
          <span
            key={i}
            className="flex h-11 w-9 items-center justify-center rounded-[3px] bg-tile font-display text-2xl text-ink shadow-[inset_0_-3px_0_rgba(0,0,0,0.18),0_2px_6px_rgba(0,0,0,0.4)] sm:h-14 sm:w-11 sm:text-4xl"
            aria-hidden="true"
          >
            {ch}
          </span>
        ),
      )}
    </div>
  )
}

interface Winner {
  issue: JiraIssue
  index: number
  wedgeCount: number
}

export default function App() {
  const [filters, dispatch] = useReducer(filtersReducer, initialFilters)
  const [winner, setWinner] = useState<Winner | null>(null)
  const [muted, setMutedState] = useState(isMuted)
  const issuesQuery = useIssues(filters)

  // show open: the chant, then the studio theme humming under everything
  useEffect(() => {
    startShowOpen()
  }, [])

  // a new filter combination is a new round — clear the previous winner
  useEffect(() => {
    setWinner(null)
  }, [filters])

  // reveal cue when a freshly chosen project's board comes up
  const revealPlayedFor = useRef<string | null>(null)
  useEffect(() => {
    if (
      filters.projectKey &&
      issuesQuery.isSuccess &&
      revealPlayedFor.current !== filters.projectKey
    ) {
      revealPlayedFor.current = filters.projectKey
      playSfx('puzzle-reveal', 0.4)
    }
  }, [filters.projectKey, issuesQuery.isSuccess])

  const toggleMute = () => {
    setMuted(!muted)
    setMutedState(!muted)
  }

  return (
    <SetupGuard>
      <div className="mx-auto max-w-6xl px-6 py-8">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 font-wedge text-xs font-semibold uppercase tracking-[0.35em] text-gold">
              The backlog game show
            </p>
            <TitleTiles text="WHEEL OF JIRA" />
          </div>
          <div className="flex items-center gap-3">
            {mockEnabled && (
              <span className="rounded-full border-2 border-gold/60 px-3 py-1 font-wedge text-xs font-semibold uppercase tracking-widest text-gold">
                Mock mode
              </span>
            )}
            <button
              type="button"
              onClick={toggleMute}
              aria-pressed={muted}
              title={muted ? 'Sound is off' : 'Sound is on'}
              className="rounded-full border-2 border-studio-edge px-3 py-1 font-wedge text-xs font-semibold uppercase tracking-widest text-cloud transition-colors hover:border-gold/70 hover:text-tile"
            >
              {muted ? '🔇 Sound off' : '🔊 Sound on'}
            </button>
          </div>
        </header>

        <FilterBar filters={filters} dispatch={dispatch} />

        {filters.projectKey === null ? (
          <div className="mt-16 text-center">
            <p className="font-display text-2xl text-cloud">
              Pick a project to start the round.
            </p>
          </div>
        ) : (
          <main className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
            <WheelPanel
              issues={issuesQuery.data?.issues ?? []}
              truncated={issuesQuery.data?.truncated ?? false}
              approxTotal={issuesQuery.data?.approxTotal}
              loading={issuesQuery.isLoading}
              error={issuesQuery.error}
              onWinner={(issue, index, wedgeCount) =>
                setWinner({ issue, index, wedgeCount })
              }
            />
            <aside className="lg:sticky lg:top-8">
              {winner ? (
                <WinnerCard
                  key={winner.issue.key}
                  issue={winner.issue}
                  winnerIndex={winner.index}
                  wedgeCount={winner.wedgeCount}
                  projectKey={filters.projectKey}
                />
              ) : (
                <div className="rounded-xl border-2 border-studio-edge bg-studio-deep/70 p-6 text-center">
                  <p className="font-wedge text-xs font-semibold uppercase tracking-[0.3em] text-gold">
                    The category is
                  </p>
                  <p className="mt-2 font-display text-2xl text-tile">
                    Your Backlog
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-cloud">
                    Spin the wheel to reveal the next ticket. The prize wedge
                    lands here.
                  </p>
                </div>
              )}
            </aside>
          </main>
        )}
      </div>
    </SetupGuard>
  )
}

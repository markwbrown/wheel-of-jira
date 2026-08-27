import { useEffect } from 'react'
import { JiraApiError } from '../api/client'
import { playSfx } from '../lib/sound'

export function ErrorBanner({ error }: { error: unknown }) {
  useEffect(() => {
    playSfx('buzzer', 0.5)
  }, [])

  const message =
    error instanceof JiraApiError
      ? `Jira returned HTTP ${error.status}${error.messages.length ? `: ${error.messages.join('; ')}` : ''}`
      : error instanceof Error
        ? error.message
        : 'Something went wrong loading tickets.'
  return (
    <div className="mx-auto w-full max-w-[420px] drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]">
      <div
        className="bg-ink p-[6px]"
        style={{ clipPath: 'polygon(24% 0%, 76% 0%, 100% 100%, 0% 100%)' }}
      >
        <div
          className="bg-tile px-8 pb-8 pt-16 text-center"
          style={{ clipPath: 'polygon(24% 0%, 76% 0%, 100% 100%, 0% 100%)' }}
        >
          <p className="font-display text-2xl tracking-wide text-ink">
            LOSE A TURN
          </p>
          <p className="mt-3 text-sm font-semibold text-ink/80">{message}</p>
          <p className="mt-2 text-xs font-semibold text-ink/60">
            Check the filters and your .env credentials, then try again.
          </p>
        </div>
      </div>
    </div>
  )
}

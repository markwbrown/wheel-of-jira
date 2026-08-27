import { useState } from 'react'
import { JiraApiError } from '../api/client'
import { useAssignMutation, useAssignableUsers } from '../hooks/useJira'
import { playSfx } from '../lib/sound'
import type { JiraUser } from '../types/jira'

export function AssigneePicker({
  issueKey,
  projectKey,
  currentAssignee,
  onAssigned,
  tone = 'ink',
}: {
  issueKey: string
  projectKey: string
  currentAssignee: JiraUser | null
  onAssigned: (user: JiraUser | null) => void
  /** 'ink' on bright card faces, 'light' on dark ones. */
  tone?: 'ink' | 'light'
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const users = useAssignableUsers(projectKey, query)
  const mutation = useAssignMutation()

  const assign = (user: JiraUser | null) => {
    mutation.mutate(
      { issueKey, accountId: user?.accountId ?? null },
      {
        onSuccess: () => {
          playSfx('puzzle-solved', 0.4)
          onAssigned(user)
          setOpen(false)
        },
        onError: () => {
          playSfx('buzzer', 0.5)
        },
      },
    )
  }

  const errorMessage =
    mutation.error instanceof JiraApiError
      ? mutation.error.messages.join('; ') ||
        `Jira refused the assignment (HTTP ${mutation.error.status}).`
      : mutation.error instanceof Error
        ? mutation.error.message
        : null

  return (
    <div className="mt-3">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={
            'rounded-lg border-2 px-4 py-2 font-wedge text-sm font-semibold uppercase tracking-wider transition-colors ' +
            (tone === 'ink'
              ? 'border-ink bg-ink text-gold hover:bg-studio'
              : 'border-tile bg-gold text-ink hover:bg-tile')
          }
        >
          {currentAssignee ? 'Reassign prize…' : 'Award to…'}
        </button>
      ) : (
        <div className="rounded-lg border-2 border-ink/40 bg-tile p-3 text-left">
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search contestants…"
            className="w-full rounded-md border-2 border-ink/30 bg-white px-3 py-1.5 text-sm text-ink placeholder:text-ink/40"
          />
          <ul className="mt-2 max-h-52 space-y-0.5 overflow-y-auto">
            {users.isLoading && (
              <li className="px-2 py-1.5 text-sm text-ink/60">Loading…</li>
            )}
            {users.data?.length === 0 && (
              <li className="px-2 py-1.5 text-sm text-ink/60">
                No assignable people found.
              </li>
            )}
            {users.data?.map((user) => (
              <li key={user.accountId}>
                <button
                  type="button"
                  disabled={mutation.isPending}
                  onClick={() => assign(user)}
                  className="w-full rounded-md px-2 py-1.5 text-left text-sm font-semibold text-ink transition-colors hover:bg-gold/30 disabled:opacity-50"
                >
                  {user.displayName}
                  {user.accountId === currentAssignee?.accountId && (
                    <span className="ml-2 text-xs text-ink/50">(current)</span>
                  )}
                </button>
              </li>
            ))}
            {currentAssignee && (
              <li>
                <button
                  type="button"
                  disabled={mutation.isPending}
                  onClick={() => assign(null)}
                  className="w-full rounded-md px-2 py-1.5 text-left text-sm text-ink/60 transition-colors hover:bg-gold/30 disabled:opacity-50"
                >
                  Unassign
                </button>
              </li>
            )}
          </ul>
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                mutation.reset()
              }}
              className="text-xs text-ink/60 underline underline-offset-2 hover:text-ink"
            >
              Cancel
            </button>
            {mutation.isPending && (
              <span className="text-xs text-ink/60">Assigning…</span>
            )}
          </div>
          {errorMessage && (
            <p className="mt-2 text-xs font-semibold text-[#b3001b]">{errorMessage}</p>
          )}
        </div>
      )}
    </div>
  )
}

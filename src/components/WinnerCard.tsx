import { useState } from 'react'
import { adfToPlainText, truncate } from '../lib/adf'
import type { JiraIssue, JiraUser } from '../types/jira'
import { AssigneePicker } from './AssigneePicker'
import { prizeFor } from './prizes'

function browseUrl(issue: JiraIssue): string {
  try {
    return `${new URL(issue.self).origin}/browse/${issue.key}`
  } catch {
    return `#${issue.key}`
  }
}

/** The prize wedge silhouette: narrow at the hub, wide at the rim. */
const WEDGE_CLIP = 'polygon(24% 0%, 76% 0%, 100% 100%, 0% 100%)'

export function WinnerCard({
  issue,
  winnerIndex,
  wedgeCount,
  projectKey,
}: {
  issue: JiraIssue
  winnerIndex: number
  wedgeCount: number
  projectKey: string
}) {
  const [assignee, setAssignee] = useState<JiraUser | null>(issue.fields.assignee)
  const blurb = truncate(adfToPlainText(issue.fields.description), 180)
  const prize = prizeFor(winnerIndex, wedgeCount)
  const ink = prize.fg === 'ink'

  const text = ink ? 'text-ink' : 'text-tile'
  const textSoft = ink ? 'text-ink/75' : 'text-tile/85'
  const textFaint = ink ? 'text-ink/60' : 'text-tile/70'
  const chip = ink ? 'border-ink/60 text-ink' : 'border-tile/70 text-tile'
  const rule = ink ? 'border-ink/25' : 'border-tile/30'

  return (
    <div className="drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]">
      {/* gold rim of the wedge, then the wedge face inside it */}
      <div className="bg-gold p-[6px]" style={{ clipPath: WEDGE_CLIP }}>
        <div
          className="relative overflow-hidden px-8 pb-7 pt-8 text-center"
          style={{ clipPath: WEDGE_CLIP, background: prize.background }}
        >
          {prize.decor}

          <div className="relative">
            <p
              className={`font-wedge text-[11px] font-semibold uppercase tracking-[0.3em] ${textFaint}`}
            >
              You've won
            </p>

            <a
              href={browseUrl(issue)}
              target="_blank"
              rel="noreferrer"
              className={`mt-1 block font-display text-3xl leading-tight ${text} hover:underline hover:decoration-2 hover:underline-offset-4`}
            >
              {issue.key}
            </a>

            <div className="mt-2 flex items-center justify-center">
              <span
                className={`rounded-full border-2 px-2.5 py-0.5 font-wedge text-[11px] font-semibold uppercase ${chip}`}
              >
                {issue.fields.status.name}
              </span>
            </div>

            <h2
              className={`mx-auto mt-3 max-w-[18ch] font-display text-lg leading-snug ${text}`}
            >
              {issue.fields.summary}
            </h2>

            <p
              className={`mx-auto mt-3 max-w-[26ch] text-sm font-semibold leading-relaxed ${textSoft}`}
            >
              {blurb || '(no description)'}
            </p>

            {issue.fields.parent && (
              <p
                className={`mt-3 font-wedge text-xs font-semibold uppercase tracking-wider ${textFaint}`}
              >
                Epic: {issue.fields.parent.key}
                {issue.fields.parent.fields?.summary
                  ? ` — ${issue.fields.parent.fields.summary}`
                  : ''}
              </p>
            )}

            <div className={`mt-5 border-t-2 pt-4 ${rule}`}>
              <p className={`text-sm font-bold ${text}`}>
                {assignee ? assignee.displayName : 'Unassigned'}
                <span className={`font-semibold ${textFaint}`}> holds this prize</span>
              </p>
              <AssigneePicker
                issueKey={issue.key}
                projectKey={projectKey}
                currentAssignee={assignee}
                onAssigned={setAssignee}
                tone={prize.fg}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

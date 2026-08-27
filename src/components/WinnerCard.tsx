import { useState } from 'react'
import { adfToPlainText, truncate } from '../lib/adf'
import type { JiraIssue, JiraUser } from '../types/jira'
import { AssigneePicker } from './AssigneePicker'

function browseUrl(issue: JiraIssue): string {
  try {
    return `${new URL(issue.self).origin}/browse/${issue.key}`
  } catch {
    return `#${issue.key}`
  }
}

/** The prize wedge silhouette: narrow at the hub, wide at the rim. */
const WEDGE_CLIP = 'polygon(24% 0%, 76% 0%, 100% 100%, 0% 100%)'

function PalmTree({ className, flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden="true">
      <g
        fill="#0e3a34"
        transform={flip ? 'scale(-1,1) translate(-100,0)' : undefined}
      >
        <path d="M52 120 C50 92 48 72 43 52 L53 49 C59 72 59 96 61 120 Z" />
        <path d="M48 52 C30 42 13 42 2 52 C15 30 38 32 49 45 Z" />
        <path d="M48 50 C35 31 19 24 4 28 C21 12 43 23 51 42 Z" />
        <path d="M49 48 C47 27 37 13 23 8 C43 6 55 25 53 44 Z" />
        <path d="M51 47 C58 27 72 16 88 18 C72 4 53 18 48 40 Z" />
        <path d="M53 49 C69 37 85 37 97 47 C83 27 60 29 50 44 Z" />
        <circle cx="43" cy="54" r="4.5" />
        <circle cx="52" cy="57" r="4.5" />
      </g>
    </svg>
  )
}

export function WinnerCard({
  issue,
  projectKey,
}: {
  issue: JiraIssue
  projectKey: string
}) {
  const [assignee, setAssignee] = useState<JiraUser | null>(issue.fields.assignee)
  const blurb = truncate(adfToPlainText(issue.fields.description), 180)

  return (
    <div className="drop-shadow-[0_10px_24px_rgba(0,0,0,0.55)]">
      {/* gold rim of the wedge, then the wedge face inside it */}
      <div className="bg-gold p-[6px]" style={{ clipPath: WEDGE_CLIP }}>
        <div
          className="relative overflow-hidden px-8 pb-7 pt-8 text-center"
          style={{
            clipPath: WEDGE_CLIP,
            background:
              'linear-gradient(180deg, #00b5cc 0%, #7fdcd2 30%, #ffd23f 55%, #ff8c42 78%, #e4507a 100%)',
          }}
        >
          {/* prize-wedge scenery */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[8%] top-[24%] h-12 w-12 rounded-full bg-[#fff3b0] opacity-90 blur-[1px]"
          />
          <PalmTree className="pointer-events-none absolute -left-4 bottom-0 w-28 opacity-80" />
          <PalmTree
            flip
            className="pointer-events-none absolute -right-4 bottom-0 w-24 opacity-70"
          />

          <div className="relative">
            <p className="font-wedge text-[11px] font-semibold uppercase tracking-[0.3em] text-ink/70">
              You've won
            </p>

            <div className="mt-2 flex items-center justify-center gap-2">
              <a
                href={browseUrl(issue)}
                target="_blank"
                rel="noreferrer"
                className="font-wedge text-base font-bold text-ink underline decoration-2 underline-offset-4 hover:text-studio"
              >
                {issue.key}
              </a>
              <span className="rounded-full border-2 border-ink/60 px-2.5 py-0.5 font-wedge text-[11px] font-semibold uppercase text-ink">
                {issue.fields.status.name}
              </span>
            </div>

            <h2 className="mx-auto mt-3 max-w-[18ch] font-display text-xl leading-snug text-ink">
              {issue.fields.summary}
            </h2>

            <p className="mx-auto mt-3 max-w-[26ch] text-sm font-semibold leading-relaxed text-ink/80">
              {blurb || '(no description)'}
            </p>

            {issue.fields.parent && (
              <p className="mt-3 font-wedge text-xs font-semibold uppercase tracking-wider text-ink/70">
                Epic: {issue.fields.parent.key}
                {issue.fields.parent.fields?.summary
                  ? ` — ${issue.fields.parent.fields.summary}`
                  : ''}
              </p>
            )}

            <div className="mt-5 border-t-2 border-ink/25 pt-4">
              <p className="text-sm font-bold text-ink">
                {assignee ? assignee.displayName : 'Unassigned'}
                <span className="font-semibold text-ink/60"> holds this prize</span>
              </p>
              <AssigneePicker
                issueKey={issue.key}
                projectKey={projectKey}
                currentAssignee={assignee}
                onAssigned={setAssignee}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState, type Dispatch } from 'react'
import { useProjectStatuses } from '../hooks/useJira'
import type { FilterAction } from '../lib/filters'
import type { Filters, ProjectStatus, StatusMode } from '../types/jira'

const MODES: Array<{ mode: Exclude<StatusMode, 'custom'>; label: string }> = [
  { mode: 'not-done', label: 'Not done' },
  { mode: 'todo', label: 'To do' },
  { mode: 'in-progress', label: 'In progress' },
  { mode: 'all', label: 'All' },
]

const CATEGORY_LABELS: Record<ProjectStatus['categoryKey'], string> = {
  new: 'To do',
  indeterminate: 'In progress',
  done: 'Done',
  other: 'Other',
}

const CATEGORY_ORDER: Array<ProjectStatus['categoryKey']> = [
  'new',
  'indeterminate',
  'done',
  'other',
]

export function StatusFilter({
  filters,
  dispatch,
}: {
  filters: Filters
  dispatch: Dispatch<FilterAction>
}) {
  const [refineOpen, setRefineOpen] = useState(false)
  const statuses = useProjectStatuses(filters.projectKey)

  if (!filters.projectKey) return null

  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    statuses: (statuses.data ?? []).filter((s) => s.categoryKey === category),
  })).filter((group) => group.statuses.length > 0)

  return (
    <div className="mt-4 border-t-2 border-studio-edge/60 pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 font-wedge text-[11px] font-semibold uppercase tracking-[0.3em] text-gold">
          Status
        </span>
        {MODES.map(({ mode, label }) => {
          const active = filters.statusMode === mode
          return (
            <button
              key={mode}
              type="button"
              onClick={() => dispatch({ type: 'set-status-mode', mode })}
              className={
                'rounded-full border-2 px-3 py-1 font-wedge text-xs font-semibold uppercase tracking-wide transition-colors ' +
                (active
                  ? 'border-gold bg-gold text-ink'
                  : 'border-studio-edge text-cloud hover:border-gold/70 hover:text-tile')
              }
            >
              {label}
            </button>
          )
        })}
        {(statuses.data?.length ?? 0) > 0 && (
          <button
            type="button"
            onClick={() => setRefineOpen((open) => !open)}
            className={
              'ml-auto rounded-full border-2 px-3 py-1 font-wedge text-xs font-semibold uppercase tracking-wide transition-colors ' +
              (filters.statusMode === 'custom'
                ? 'border-gold bg-gold text-ink'
                : 'border-studio-edge text-cloud hover:border-gold/70 hover:text-tile')
            }
          >
            {refineOpen ? 'Hide statuses' : 'Refine statuses'}
            {filters.statusMode === 'custom' ? ` (${filters.statusNames.length})` : ''}
          </button>
        )}
      </div>

      {refineOpen && (
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {grouped.map((group) => (
            <div key={group.category}>
              <p className="font-wedge text-[10px] font-semibold uppercase tracking-[0.25em] text-cloud">
                {CATEGORY_LABELS[group.category]}
              </p>
              <ul className="mt-1.5 space-y-1">
                {group.statuses.map((status) => (
                  <li key={status.id}>
                    <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-tile">
                      <input
                        type="checkbox"
                        className="accent-[#ffd23f]"
                        checked={filters.statusNames.includes(status.name)}
                        onChange={() =>
                          dispatch({ type: 'toggle-status', name: status.name })
                        }
                      />
                      {status.name}
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { CalendarPlus, MapPin, RefreshCw } from 'lucide-react'

import { countdown, formatMatchDate, mapsUrl, matchOutcome, matchToIcs, type Outcome } from './matches'
import type { ClubMatch } from './types'

type Club = {
  /** Short name used in "Steelers vs …". */
  name: string
  /** Every way the club's name may appear at the start of a result. */
  resultNames: readonly string[]
  timeZone: string
}

const OUTCOME: Record<Outcome, { letter: string; label: string; className: string }> = {
  won: { letter: 'W', label: 'Won', className: 'bg-emerald-700 text-white' },
  lost: { letter: 'L', label: 'Lost', className: 'bg-slate-600 text-white' },
  tied: { letter: 'T', label: 'Tied', className: 'bg-amber-400 text-black' },
  'no-result': { letter: 'N', label: 'No result', className: 'bg-slate-300 text-black' },
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--club-link)'

function downloadIcs(match: ClubMatch, clubName: string) {
  const url = URL.createObjectURL(new Blob([matchToIcs(match, clubName)], { type: 'text/calendar' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `${clubName}-vs-${match.opponent}.ics`.toLowerCase().replace(/[^a-z0-9.]+/g, '-')
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Venue({ venue }: { venue: string }) {
  return (
    <a
      href={mapsUrl(venue)}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold text-(--club-link) hover:underline ${focusRing}`}
    >
      <MapPin className="size-4 shrink-0" aria-hidden />
      <span>
        {venue}
        <span className="sr-only"> (opens map)</span>
      </span>
    </a>
  )
}

function NextMatch({ match, club }: { match: ClubMatch; club: Club }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [])

  const when = formatMatchDate(match, club.timeZone)
  const left = countdown(match.startsAt, now)

  return (
    <article className="rounded-2xl bg-(--club-deep) p-5 text-white sm:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-(--club-accent)">Next match</p>
          <h3 className="mt-1 text-2xl font-extrabold text-balance text-white sm:text-3xl">
            {match.teamName ?? club.name} vs {match.opponent}
          </h3>
          <p className="mt-2 text-white/85">
            {when.long}, {when.time}
            {match.format ? ` · ${match.format}` : ''}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => downloadIcs(match, club.name)}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg bg-(--club-accent) px-4 text-sm font-bold text-black hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <CalendarPlus className="size-4" aria-hidden />
              Add to calendar
            </button>
            {match.venue ? (
              <a
                href={mapsUrl(match.venue)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/40 px-4 py-2 text-sm font-bold text-white hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MapPin className="size-4 shrink-0" aria-hidden />
                {match.venue}
              </a>
            ) : null}
          </div>
        </div>
        {!match.timeLabel ? (
          <dl className="grid grid-cols-3 gap-2 text-center" aria-label="Time until the match starts">
            {(['days', 'hours', 'minutes'] as const).map((unit) => (
              <div key={unit} className="flex flex-col-reverse rounded-xl bg-white/10 px-4 py-3 sm:min-w-20">
                <dt className="text-xs text-white/80">{unit}</dt>
                <dd className="text-3xl font-extrabold tabular-nums">{left[unit]}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </article>
  )
}

function MatchRow({ match, club }: { match: ClubMatch; club: Club }) {
  const when = formatMatchDate(match, club.timeZone)
  const outcome = matchOutcome(match, club.resultNames)
  const scheduled = match.status === 'scheduled'

  return (
    <li className="flex gap-4 py-4 sm:gap-6">
      <div className="w-12 shrink-0 text-center" aria-hidden>
        <div className="text-2xl leading-none font-extrabold text-(--club-heading) tabular-nums">{when.day}</div>
        <div className="mt-1 text-sm text-slate-600 dark:text-slate-400">{when.month}</div>
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
          {match.teamName ?? club.name} vs {match.opponent}
        </h3>
        {match.status === 'cancelled' ? (
          <p className="font-semibold text-red-700 dark:text-red-400">Cancelled</p>
        ) : match.result ? (
          <p className="font-semibold text-slate-800 dark:text-slate-200">{match.result}</p>
        ) : null}
        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
          {when.long}
          {scheduled ? `, ${when.time}` : ''}
          {match.format ? ` · ${match.format}` : ''}
        </p>
        <div className="flex flex-wrap items-center gap-x-5">
          {match.venue ? <Venue venue={match.venue} /> : null}
          {scheduled ? (
            <button
              type="button"
              onClick={() => downloadIcs(match, club.name)}
              className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded text-sm font-semibold text-(--club-link) hover:underline ${focusRing}`}
            >
              <CalendarPlus className="size-4" aria-hidden />
              Add to calendar
            </button>
          ) : null}
        </div>
      </div>
      {outcome ? (
        <span className={`h-fit shrink-0 rounded-md px-2.5 py-1 text-sm font-bold ${OUTCOME[outcome].className}`}>
          {OUTCOME[outcome].label}
        </span>
      ) : null}
    </li>
  )
}

/** Most recent on the right, the way cricket form is usually read. */
function Form({ results, club }: { results: ClubMatch[]; club: Club }) {
  const recent = results
    .flatMap((match) => {
      const outcome = matchOutcome(match, club.resultNames)
      return outcome ? [{ match, outcome }] : []
    })
    .slice(0, 5)
    .reverse()
  if (recent.length < 2) return null

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Recent form</span>
      <ol className="flex gap-1.5" aria-label="Recent form, latest last">
        {recent.map(({ match, outcome }) => (
          <li
            key={match.id}
            title={`${OUTCOME[outcome].label} vs ${match.opponent}`}
            className={`grid size-8 place-items-center rounded-md text-sm font-bold ${OUTCOME[outcome].className}`}
          >
            <span aria-hidden>{OUTCOME[outcome].letter}</span>
            <span className="sr-only">
              {OUTCOME[outcome].label} vs {match.opponent}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

const pill = (active: boolean) =>
  `inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors ${focusRing} ${
    active
      ? 'bg-(--club-primary) text-white'
      : 'bg-slate-100 text-slate-800 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
  }`

export function MatchCentre({
  upcoming,
  results,
  club,
  loading,
  failed,
  onRetry,
  emptyUpcoming,
  emptyResults,
  previewCount,
  pastLabel = 'Results',
}: {
  upcoming: ClubMatch[]
  results: ClubMatch[]
  club: Club
  loading: boolean
  /** True when match data could not be loaded, which is different from having no matches. */
  failed: boolean
  onRetry: () => void
  emptyUpcoming: ReactNode
  emptyResults: ReactNode
  /** Homepage mode: show this many rows and hide the team filter. */
  previewCount?: number
  /** Rename the results tab when it also lists games without a published result. */
  pastLabel?: string
}) {
  const [chosenView, setView] = useState<'upcoming' | 'results' | null>(null)
  const [team, setTeam] = useState<string | null>(null)

  // Off season there is nothing upcoming, so open on results instead of an empty tab.
  const view = chosenView ?? (upcoming.length === 0 && results.length > 0 ? 'results' : 'upcoming')
  const teams = useMemo(
    () => [...new Set([...upcoming, ...results].flatMap((m) => m.teamName ?? []))].sort(),
    [upcoming, results],
  )

  if (loading) {
    return (
      <div role="status" className="space-y-3">
        <span className="sr-only">Loading matches</span>
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900" />
        ))}
      </div>
    )
  }

  if (failed && upcoming.length === 0 && results.length === 0) {
    return (
      <div role="alert" className="rounded-2xl bg-slate-100 p-6 dark:bg-slate-900">
        <p className="font-semibold text-slate-900 dark:text-slate-50">Matches didn’t load.</p>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Check your connection, then try again.</p>
        <button type="button" onClick={onRetry} className={`mt-4 ${pill(true)}`}>
          <RefreshCw className="size-4" aria-hidden />
          Try again
        </button>
      </div>
    )
  }

  const next = upcoming.find((m) => m.status === 'scheduled')
  const inTeam = (m: ClubMatch) => team === null || m.teamName === team
  const all = (view === 'upcoming' ? upcoming.filter((m) => m !== next) : results).filter(inTeam)
  const shown = previewCount ? all.slice(0, previewCount) : all
  const nextIsVisible = view === 'upcoming' && next && inTeam(next)

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2" role="group" aria-label="Show matches">
          <button type="button" aria-pressed={view === 'upcoming'} onClick={() => setView('upcoming')} className={pill(view === 'upcoming')}>
            Upcoming <span className="tabular-nums opacity-80">{upcoming.length}</span>
          </button>
          <button type="button" aria-pressed={view === 'results'} onClick={() => setView('results')} className={pill(view === 'results')}>
            {pastLabel} <span className="tabular-nums opacity-80">{results.length}</span>
          </button>
        </div>
        <Form results={results.filter(inTeam)} club={club} />
      </div>

      {!previewCount && teams.length > 1 ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by team">
          <button type="button" aria-pressed={team === null} onClick={() => setTeam(null)} className={pill(team === null)}>
            All teams
          </button>
          {teams.map((name) => (
            <button key={name} type="button" aria-pressed={team === name} onClick={() => setTeam(name)} className={pill(team === name)}>
              {name}
            </button>
          ))}
        </div>
      ) : null}

      {nextIsVisible ? <NextMatch match={next} club={club} /> : null}

      {shown.length > 0 ? (
        <ul className="divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {shown.map((match) => (
            <MatchRow key={match.id} match={match} club={club} />
          ))}
        </ul>
      ) : nextIsVisible ? null : (
        <div className="rounded-2xl bg-slate-100 p-6 text-slate-700 dark:bg-slate-900 dark:text-slate-300">
          {view === 'upcoming' ? emptyUpcoming : emptyResults}
        </div>
      )}
    </div>
  )
}

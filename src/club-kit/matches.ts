import type { ClubMatch } from './types'

export type Outcome = 'won' | 'lost' | 'tied' | 'no-result'

/**
 * Reads the outcome from approved result text ("Steelers won by 8 wickets").
 * Returns null when the wording is unclear, so the site never guesses who won.
 */
export function matchOutcome(match: ClubMatch, clubNames: readonly string[]): Outcome | null {
  const result = match.result?.toLowerCase().trim()
  if (!result) return null
  if (/\b(no result|abandoned|washed out)\b/.test(result)) return 'no-result'

  const winner = result.match(/^(.+?)\s+(?:won|win|beat|defeated)\b/)?.[1]
  if (winner) {
    if (winner === match.opponent.toLowerCase()) return 'lost'
    const ours = [...clubNames, match.teamName ?? ''].map((n) => n.toLowerCase()).filter(Boolean)
    return ours.includes(winner) ? 'won' : null
  }
  return /\b(tied|tie)\b/.test(result) ? 'tied' : null
}

/** Hand-entered fixtures carry a calendar date, which must not shift with the visitor's time zone. */
function displayDate(match: ClubMatch) {
  return match.timeLabel ? new Date(`${match.startsAt.slice(0, 10)}T12:00:00Z`) : new Date(match.startsAt)
}

export function formatMatchDate(match: ClubMatch, timeZone: string) {
  const zone = match.timeLabel ? 'UTC' : timeZone
  const date = displayDate(match)
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-US', { timeZone: zone, ...options }).format(date)
  return {
    day: part({ day: 'numeric' }),
    month: part({ month: 'short' }),
    long: part({ weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }),
    time: match.timeLabel ?? part({ hour: 'numeric', minute: '2-digit' }),
  }
}

export function mapsUrl(venue: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`
}

export function countdown(startsAt: string, now: number) {
  const minutes = Math.max(0, Math.floor((Date.parse(startsAt) - now) / 60_000))
  return { days: Math.floor(minutes / 1440), hours: Math.floor((minutes % 1440) / 60), minutes: minutes % 60 }
}

const icsText = (value: string) => value.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n')
const icsTime = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '')

/** Calendar block length by format. Only used to size the calendar entry. */
function matchHours(format: string | null) {
  if (format && /t10/i.test(format)) return 2
  if (format && /t20/i.test(format)) return 4
  return 3
}

export function matchToIcs(match: ClubMatch, clubName: string, now = Date.now()) {
  const start = Date.parse(match.startsAt)
  const day = match.startsAt.slice(0, 10).replace(/-/g, '')
  const when = match.timeLabel
    ? [`DTSTART;VALUE=DATE:${day}`]
    : [`DTSTART:${icsTime(start)}`, `DTEND:${icsTime(start + matchHours(match.format) * 3_600_000)}`]
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Club site//Fixtures//EN',
    'BEGIN:VEVENT',
    `UID:${match.id}@club-fixtures`,
    `DTSTAMP:${icsTime(now)}`,
    ...when,
    `SUMMARY:${icsText(`${match.teamName ?? clubName} vs ${match.opponent}`)}`,
    ...(match.venue ? [`LOCATION:${icsText(match.venue)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}

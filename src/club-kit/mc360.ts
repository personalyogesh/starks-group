import type {
  ClubFeed,
  ClubMatch,
  ClubNews,
  ClubPhoto,
  ClubRecognition,
  ClubTeam,
  FeedSection,
} from './types'

/**
 * Read-only client for the My Cricket 360 public API (`/v1/public/orgs/{slug}`).
 * The API returns only what club admins have approved for the public, so nothing here needs a sign-in.
 */

type Json = Record<string, unknown>

const text = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() !== '' ? value.trim() : null

const isDate = (value: string | null): value is string => value !== null && !Number.isNaN(Date.parse(value))

/** Maps rows one by one and drops any that are malformed, so one bad row never blanks a section. */
function rows<T>(value: unknown, map: (row: Json) => T | null): T[] {
  if (!Array.isArray(value)) throw new Error('Expected a list')
  return value.flatMap((row) => {
    const mapped = row && typeof row === 'object' ? map(row as Json) : null
    return mapped ? [mapped] : []
  })
}

function toMatch(row: Json): ClubMatch | null {
  const id = text(row.id)
  const startsAt = text(row.starts_at)
  const opponent = text(row.opponent)
  if (!id || !isDate(startsAt) || !opponent) return null
  const status = row.status === 'completed' || row.status === 'cancelled' ? row.status : 'scheduled'
  return {
    id,
    startsAt,
    opponent,
    venue: text(row.venue),
    format: text(row.format_name) ?? text(row.format),
    status,
    result: text(row.result),
    teamName: text((row.team as Json | null)?.name),
  }
}

function toTeam(row: Json): ClubTeam | null {
  const id = text(row.id)
  const name = text(row.name)
  if (!id || !name) return null
  return {
    id,
    name,
    division: text(row.division),
    season: text(row.season),
    format: text(row.format_name) ?? text(row.format),
  }
}

function toNews(row: Json): ClubNews | null {
  const id = text(row.id)
  const title = text(row.title)
  const publishedAt = text(row.published_at)
  if (!id || !title || !isDate(publishedAt)) return null
  return { id, title, body: text(row.body) ?? '', publishedAt }
}

function toRecognition(row: Json): ClubRecognition | null {
  const id = text(row.id)
  const title = text(row.title)
  const publishedAt = text(row.published_at)
  if (!id || !title || !isDate(publishedAt)) return null
  return {
    id,
    title,
    description: text(row.description),
    imageUrl: text(row.image_url),
    playerName: text(row.player_name),
    teamName: text(row.team_name),
    publishedAt,
  }
}

function toPhotos(row: Json): ClubPhoto[] | null {
  const title = text(row.title)
  const publishedAt = text(row.published_at)
  if (!title || !isDate(publishedAt) || !Array.isArray(row.items)) return null
  return (row.items as Json[]).flatMap((item) => {
    const id = text(item?.id)
    const src = text(item?.image_url)
    if (!id || !src) return []
    return [
      {
        id,
        src,
        title,
        year: String(new Date(publishedAt).getFullYear()),
        caption: text(item.caption) ?? text(row.description) ?? '',
      },
    ]
  })
}

export const EMPTY_FEED: ClubFeed = {
  fixtures: [],
  results: [],
  teams: [],
  news: [],
  recognitions: [],
  photos: [],
}

export type FeedResult = { feed: ClubFeed; failed: FeedSection[] }

/** Loads every public section. A section that fails is reported in `failed`; the others still render. */
export async function loadClubFeed(baseUrl: string, slug: string, timeoutMs = 12_000): Promise<FeedResult> {
  const failed: FeedSection[] = []

  async function section<T>(name: FeedSection, parse: (json: unknown) => T, empty: T): Promise<T> {
    try {
      const res = await fetch(`${baseUrl}/v1/public/orgs/${encodeURIComponent(slug)}/${name}?limit=50`, {
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(timeoutMs),
      })
      if (!res.ok) throw new Error(`${res.status} from ${name}`)
      return parse(await res.json())
    } catch {
      failed.push(name)
      return empty
    }
  }

  const [fixtures, results, teams, news, recognitions, albums] = await Promise.all([
    section('fixtures', (j) => rows(j, toMatch), []),
    section('results', (j) => rows(j, toMatch), []),
    section('teams', (j) => rows(j, toTeam), []),
    section('announcements', (j) => rows(j, toNews), []),
    section('recognitions', (j) => rows(j, toRecognition), []),
    section('galleries', (j) => rows(j, toPhotos), [] as ClubPhoto[][]),
  ])

  return { feed: { fixtures, results, teams, news, recognitions, photos: albums.flat() }, failed }
}

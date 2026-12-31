/** Shapes shared by every club site. Nothing here knows about a particular club. */

export type ClubMatch = {
  id: string
  /** ISO date-time. When `timeLabel` is set only the date part is meaningful. */
  startsAt: string
  /** Free-text start time for hand-entered fixtures ("10:00 AM", "TBC"). */
  timeLabel?: string
  opponent: string
  venue: string | null
  format: string | null
  status: 'scheduled' | 'completed' | 'cancelled'
  /** Admin-approved result text, e.g. "Steelers won by 8 wickets". */
  result: string | null
  teamName: string | null
}

export type ClubTeam = {
  id: string
  name: string
  division: string | null
  season: string | null
  format: string | null
}

export type ClubNews = {
  id: string
  title: string
  body: string
  /** ISO date or date-time. */
  publishedAt: string
}

export type ClubRecognition = {
  id: string
  title: string
  description: string | null
  imageUrl: string | null
  playerName: string | null
  teamName: string | null
  publishedAt: string
}

export type ClubPhoto = {
  id: string
  /** Season or calendar year used for filtering. */
  year: string
  title: string
  caption: string
  src: string
  /** Optional resized versions, for sites with an image optimizer. */
  srcSet?: string
}

export type ClubSeason = {
  year: string
  /** Shirt colours for that season's kit, as CSS colours. */
  kit: { body: string; sleeves: string }
  photo: ClubPhoto
}

export type ClubFeed = {
  fixtures: ClubMatch[]
  results: ClubMatch[]
  teams: ClubTeam[]
  news: ClubNews[]
  recognitions: ClubRecognition[]
  photos: ClubPhoto[]
}

export type FeedSection = 'fixtures' | 'results' | 'teams' | 'announcements' | 'recognitions' | 'galleries'

"use client";

import { useMemo } from "react";

import { useClubFeed, type ClubMatch, type ClubNews } from "@/club-kit";
import {
  CLUB_ANNOUNCEMENTS,
  getPublicMegaSmashFixtures,
  PUBLIC_SITE,
  VERIFIED_MATCH_RESULTS,
} from "@/content/publicSite";
import { MEGA_SMASH_2026_OFFICIAL_SCHEDULE } from "@/data/starksFixtures2026";

const times = new Map(MEGA_SMASH_2026_OFFICIAL_SCHEDULE.map((row) => [row.gameNumber, row]));
const pad = (n: number) => String(n).padStart(2, "0");

/** The Mega Smash 2026 schedule runs July to October, so every start time is Eastern Daylight Time. */
const schedule: ClubMatch[] = getPublicMegaSmashFixtures().all.map((f) => {
  const row = times.get(f.gameNumber)!;
  return {
    id: f.id,
    startsAt: `${f.date}T${pad(row.hour24)}:${pad(row.minute)}:00-04:00`,
    opponent: f.opponent,
    venue: f.venue,
    format: `${f.seasonLabel}, game ${f.gameNumber}`,
    status: "scheduled",
    result: null,
    teamName: null,
  };
});

const localResults: ClubMatch[] = VERIFIED_MATCH_RESULTS.map((r) => ({
  id: r.id,
  startsAt: r.date,
  timeLabel: "Final",
  opponent: r.opponent,
  venue: r.venue,
  format: r.seasonLabel ?? null,
  status: "completed",
  result: r.resultSummary,
  teamName: null,
}));

const localNews: ClubNews[] = CLUB_ANNOUNCEMENTS.map((a) => ({
  id: a.id,
  title: a.title,
  body: a.summary,
  publishedAt: `${a.date}T12:00:00Z`,
}));

function matchKey(match: ClubMatch) {
  const day = match.timeLabel
    ? match.startsAt.slice(0, 10)
    : new Date(match.startsAt).toLocaleDateString("en-CA", { timeZone: PUBLIC_SITE.timeZone });
  return `${day}|${match.opponent.toLowerCase()}`;
}

/** Keeps the first copy of a match, so list the most trusted source first. */
function uniqueMatches(matches: ClubMatch[]) {
  const seen = new Set<string>();
  return matches.filter((match) => {
    const key = matchKey(match);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Approved My Cricket 360 content first, then verified results and the schedule kept in this repo. */
export function useStarksFeed() {
  const { feed, loading, failed, retry } = useClubFeed({
    baseUrl: PUBLIC_SITE.myCricket360.apiBase,
    slug: PUBLIC_SITE.myCricket360.slug,
  });

  return useMemo(() => {
    const now = new Date().getTime();
    const matches = uniqueMatches([...feed.results, ...feed.fixtures, ...localResults, ...schedule]);
    const isPast = (m: ClubMatch) => m.status === "completed" || Date.parse(m.startsAt) < now;

    return {
      loading,
      retry,
      matchesFailed: failed.includes("fixtures") || failed.includes("results"),
      upcoming: matches
        .filter((m) => !isPast(m))
        .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt)),
      past: matches
        .filter(isPast)
        .map((m) => (m.status === "scheduled" ? { ...m, status: "completed" as const } : m))
        .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt)),
      teams: feed.teams,
      news: [...feed.news, ...localNews].sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)),
      recognitions: feed.recognitions,
      photos: feed.photos,
    };
  }, [feed, loading, failed, retry]);
}

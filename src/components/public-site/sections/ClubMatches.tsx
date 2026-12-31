"use client";

import { MatchCentre } from "@/club-kit";
import { PUBLIC_SITE } from "@/content/publicSite";
import { useStarksFeed } from "@/lib/useStarksFeed";

const club = {
  name: PUBLIC_SITE.teamName,
  resultNames: PUBLIC_SITE.resultNames,
  timeZone: PUBLIC_SITE.timeZone,
};

/** The match centre wired to the Starks feed. `previewCount` gives the short homepage version. */
export function ClubMatches({ previewCount }: { previewCount?: number }) {
  const { upcoming, past, loading, matchesFailed, retry } = useStarksFeed();

  return (
    <MatchCentre
      upcoming={upcoming}
      results={past}
      pastLabel="Past games"
      club={club}
      loading={loading}
      failed={matchesFailed}
      onRetry={retry}
      previewCount={previewCount}
      emptyUpcoming={
        <>
          <p className="font-semibold text-slate-900 dark:text-slate-50">No matches scheduled right now.</p>
          <p className="mt-1">
            New fixtures appear here as soon as the club publishes them.{" "}
            <a
              href={PUBLIC_SITE.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-(--club-link) underline"
            >
              Follow us on Instagram
            </a>{" "}
            to hear first.
          </p>
        </>
      }
      emptyResults={<p>Results appear here once the club confirms them.</p>}
    />
  );
}

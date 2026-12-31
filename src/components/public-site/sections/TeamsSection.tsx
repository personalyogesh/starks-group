"use client";

import { useStarksFeed } from "@/lib/useStarksFeed";

export function TeamsSection() {
  const { teams } = useStarksFeed();
  if (teams.length === 0) return null;

  return (
    <section aria-labelledby="teams-heading">
      <h2 id="teams-heading" className="text-2xl font-extrabold text-(--club-heading) sm:text-3xl">
        Our teams
      </h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2">
        {teams.map((team) => (
          <li key={team.id} className="rounded-xl bg-(--club-tint) p-5">
            <h3 className="text-xl font-extrabold text-(--club-heading)">{team.name}</h3>
            <p className="mt-1 text-slate-700 dark:text-slate-300">
              {[team.season, team.division].filter(Boolean).join(", ")}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

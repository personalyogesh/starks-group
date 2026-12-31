"use client";

import { PUBLIC_SITE } from "@/content/publicSite";
import { useStarksFeed } from "@/lib/useStarksFeed";

export function ClubNewsSection() {
  const { news } = useStarksFeed();
  if (news.length === 0) return null;

  return (
    <section aria-labelledby="announcements-heading" className="max-w-3xl">
      <h2 id="announcements-heading" className="text-2xl font-extrabold text-(--club-heading) sm:text-3xl">
        Club news
      </h2>
      <ul className="mt-4 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800">
        {news.slice(0, 4).map((item) => (
          <li key={item.id} className="py-4">
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">{item.title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {new Date(item.publishedAt).toLocaleDateString("en-US", {
                timeZone: PUBLIC_SITE.timeZone,
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            <p className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-300">{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

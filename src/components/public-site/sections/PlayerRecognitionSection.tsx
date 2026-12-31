"use client";

import { useStarksFeed } from "@/lib/useStarksFeed";

export function PlayerRecognitionSection({ limit }: { limit?: number }) {
  const { recognitions } = useStarksFeed();
  if (recognitions.length === 0) return null;

  return (
    <section aria-labelledby="recognition-heading">
      <h2 id="recognition-heading" className="text-2xl font-extrabold text-(--club-heading) sm:text-3xl">
        Player recognition
      </h2>
      <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recognitions.slice(0, limit).map((item) => (
          <li key={item.id}>
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- already a small webp from My Cricket 360
              <img
                src={item.imageUrl}
                alt=""
                loading="lazy"
                className="mb-3 aspect-[4/5] w-full rounded-xl bg-slate-200 object-cover object-top dark:bg-slate-800"
              />
            ) : null}
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">{item.title}</h3>
            {item.playerName || item.teamName ? (
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                {[item.playerName, item.teamName].filter(Boolean).join(", ")}
              </p>
            ) : null}
            {item.description ? <p className="text-slate-600 dark:text-slate-400">{item.description}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

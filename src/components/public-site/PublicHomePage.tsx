import Image from "next/image";
import Link from "next/link";

import { SeasonExplorer, type ClubSeason } from "@/club-kit";
import { ClubAchievementsSection } from "@/components/public-site/sections/ClubAchievementsSection";
import { ClubMatches } from "@/components/public-site/sections/ClubMatches";
import { ClubNewsSection } from "@/components/public-site/sections/ClubNewsSection";
import { FeaturedSponsorSection } from "@/components/public-site/sections/FeaturedSponsorSection";
import { PlayerRecognitionSection } from "@/components/public-site/sections/PlayerRecognitionSection";
import { SocialHighlightsSection } from "@/components/public-site/sections/SocialHighlightsSection";
import { SupportStarksSection } from "@/components/public-site/sections/SupportStarksSection";
import Container from "@/components/ui/Container";
import { PUBLIC_SITE, SEASONS } from "@/content/publicSite";
import type { KeyMomentYearGroup } from "@/lib/localKeyMoments";

const heading = "text-2xl font-extrabold text-(--club-heading) sm:text-3xl";
const textLink = "inline-flex min-h-11 items-center font-bold text-(--club-link) hover:underline";

export default function PublicHomePage({ keyMomentYears }: { keyMomentYears: KeyMomentYearGroup[] }) {
  const seasons: ClubSeason[] = SEASONS.flatMap(({ year, kit, photo }) => {
    const images = keyMomentYears.find((group) => group.year === year)?.images ?? [];
    const chosen = images.find((image) => image.id === photo) ?? images[0];
    return chosen ? [{ year, kit, photo: chosen }] : [];
  });

  // Show photos that aren't already in the opener.
  const inOpener = new Set(seasons.map((s) => s.photo.id));
  const preview = keyMomentYears
    .flatMap((group) => group.images)
    .filter((image) => !inOpener.has(image.id))
    .slice(0, 8);

  return (
    <>
      <SeasonExplorer seasons={seasons}>
        <h1 className="text-4xl leading-[1.08] font-extrabold tracking-tight text-balance text-white sm:text-5xl">
          {PUBLIC_SITE.tagline.split(/(?<=\.)\s+/).map((sentence) => (
            <span key={sentence} className="block">
              {sentence}{" "}
            </span>
          ))}
        </h1>
        <p className="mt-4 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">{PUBLIC_SITE.heroIntro}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/contact?topic=play"
            className="inline-flex min-h-12 items-center rounded-lg bg-(--club-accent) px-6 font-bold text-black hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Play for us
          </Link>
          <Link
            href="/matches"
            className="inline-flex min-h-12 items-center rounded-lg border border-white/50 px-6 font-bold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            See matches
          </Link>
        </div>
      </SeasonExplorer>

      <Container className="space-y-16 py-12 sm:space-y-20 sm:py-16">
        <section aria-labelledby="matches-heading">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4">
            <h2 id="matches-heading" className={heading}>
              Matches
            </h2>
            <Link href="/matches" className={textLink}>
              All matches
            </Link>
          </div>
          <ClubMatches previewCount={3} />
        </section>

        {preview.length > 0 ? (
          <section aria-labelledby="gallery-heading">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4">
              <h2 id="gallery-heading" className={heading}>
                Match-day memories
              </h2>
              <Link href="/gallery" className={textLink}>
                All photos
              </Link>
            </div>
            <ul className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 lg:mx-0 lg:scroll-px-0 lg:px-0">
              {preview.map((photo) => (
                <li key={photo.id} className="w-[62vw] max-w-64 shrink-0 snap-start">
                  <Link
                    href={`/gallery?photo=${encodeURIComponent(photo.id)}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-slate-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--club-link) dark:bg-slate-800"
                  >
                    <Image
                      src={photo.src}
                      alt={photo.caption}
                      fill
                      sizes="(min-width: 420px) 16rem, 62vw"
                      className="object-cover transition-[filter] duration-200 group-hover:brightness-90"
                    />
                  </Link>
                  <p className="mt-2 font-semibold text-slate-800 dark:text-slate-200">{photo.title}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <PlayerRecognitionSection limit={3} />

        <section aria-labelledby="about-heading" className="max-w-3xl">
          <h2 id="about-heading" className={heading}>
            About Starks
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-700 sm:text-lg dark:text-slate-300">
            {PUBLIC_SITE.aboutBlurb}
          </p>
          <Link href="/about" className={`mt-2 ${textLink}`}>
            More about the club
          </Link>
        </section>

        <ClubAchievementsSection />
        <ClubNewsSection />
        <SocialHighlightsSection />
        <FeaturedSponsorSection />
        <SupportStarksSection compact />
      </Container>
    </>
  );
}

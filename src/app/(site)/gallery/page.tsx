import { Suspense } from "react";

import { PublicGallery } from "@/components/public-site/PublicGallery";
import Container from "@/components/ui/Container";
import { PUBLIC_SITE } from "@/content/publicSite";
import { getLocalKeyMomentYears } from "@/lib/localKeyMoments";
import { pageMetadata } from "@/lib/publicSiteMetadata";

export const metadata = pageMetadata(
  "Gallery",
  "Match-day memories and approved public photos from Starks Cricket.",
);

export default async function GalleryPage() {
  const yearGroups = await getLocalKeyMomentYears();

  return (
    <Container className="py-10 sm:py-14">
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold text-(--club-heading) sm:text-4xl">Gallery</h1>
        <p className="mt-2 text-slate-700 dark:text-slate-300">
          Team photos, trophies and match days since {PUBLIC_SITE.established}. More on{" "}
          <a
            href={PUBLIC_SITE.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-(--club-link) underline"
          >
            Instagram
          </a>
          .
        </p>
      </header>
      <Suspense>
        <PublicGallery localPhotos={yearGroups.flatMap((group) => group.images)} />
      </Suspense>
    </Container>
  );
}

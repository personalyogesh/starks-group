"use client";

import { useSearchParams } from "next/navigation";

import { PhotoGallery, type ClubPhoto } from "@/club-kit";
import { useStarksFeed } from "@/lib/useStarksFeed";

export function PublicGallery({ localPhotos }: { localPhotos: ClubPhoto[] }) {
  const { photos } = useStarksFeed();
  const params = useSearchParams();

  return (
    <PhotoGallery
      photos={[...photos, ...localPhotos].sort((a, b) => b.year.localeCompare(a.year))}
      openId={params.get("photo")}
      // Next.js keeps useSearchParams in step with replaceState, without a trip to the server.
      onOpenChange={(id) =>
        window.history.replaceState(null, "", id ? `?photo=${encodeURIComponent(id)}` : window.location.pathname)
      }
    />
  );
}

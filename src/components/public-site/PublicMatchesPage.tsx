import { ClubMatches } from "@/components/public-site/sections/ClubMatches";
import { PlayerRecognitionSection } from "@/components/public-site/sections/PlayerRecognitionSection";
import { TeamsSection } from "@/components/public-site/sections/TeamsSection";
import Container from "@/components/ui/Container";

export default function PublicMatchesPage() {
  return (
    <Container className="space-y-14 py-10 sm:py-14">
      <div>
        <h1 className="mb-6 text-3xl font-extrabold text-(--club-heading) sm:text-4xl">Matches</h1>
        <ClubMatches />
      </div>
      <TeamsSection />
      <PlayerRecognitionSection />
    </Container>
  );
}

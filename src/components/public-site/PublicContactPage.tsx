import { Suspense } from "react";

import { ClubSocialLinks } from "@/components/public-site/ClubSocialLinks";
import { ContactForm } from "@/components/public-site/ContactForm";
import Container from "@/components/ui/Container";
import { PUBLIC_SITE } from "@/content/publicSite";

const heading = "text-xl font-extrabold text-(--club-heading)";

export default function PublicContactPage() {
  return (
    <Container className="grid gap-12 py-10 sm:py-14 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
      <div>
        <h1 className="text-3xl font-extrabold text-(--club-heading) sm:text-4xl">Contact the club</h1>
        <div className="mt-6">
          <Suspense>
            <ContactForm />
          </Suspense>
        </div>
      </div>

      <div className="space-y-8 lg:pt-16">
        <section>
          <h2 className={heading}>Call us</h2>
          <a
            href={`tel:${PUBLIC_SITE.contactPhone.replace(/[^+\d]/g, "")}`}
            className="inline-flex min-h-11 items-center text-lg font-semibold text-(--club-link) hover:underline"
          >
            {PUBLIC_SITE.contactPhone}
          </a>
        </section>
        <section>
          <h2 className={heading}>Where we are</h2>
          <p className="mt-2 text-slate-700 dark:text-slate-300">
            We’re based in {PUBLIC_SITE.location}, in the Triangle area of North Carolina.
          </p>
        </section>
        <section>
          <h2 className={heading}>Follow the club</h2>
          <ClubSocialLinks variant="contact" />
        </section>
      </div>
    </Container>
  );
}

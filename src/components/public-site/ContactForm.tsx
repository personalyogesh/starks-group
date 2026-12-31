"use client";

import { useSearchParams } from "next/navigation";

import { EnquiryForm } from "@/club-kit";
import { ENQUIRY_TOPICS, PUBLIC_SITE } from "@/content/publicSite";

export function ContactForm() {
  const topic = useSearchParams().get("topic");
  return <EnquiryForm key={topic} topics={ENQUIRY_TOPICS} email={PUBLIC_SITE.contactEmail} initialTopic={topic} />;
}

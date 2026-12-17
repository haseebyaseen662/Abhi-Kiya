import { ContactSection } from "@/components/site/contact-section";
import { GuidesSection } from "@/components/site/guides-section";
import { Hero } from "@/components/site/hero";
import { JoinSection } from "@/components/site/join-section";
import { Problem } from "@/components/site/problem";
import { SeekersSection } from "@/components/site/seekers-section";
import { Testimonials } from "@/components/site/testimonials";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Problem />
      <SeekersSection />
      <GuidesSection />
      <Testimonials />
      <ContactSection />
      <JoinSection />
    </>
  );
}

import { ContactSection } from "@/components/site/contact-section";
import { Hero } from "@/components/site/hero";
import { Pricing } from "@/components/site/pricing";
import { Problem } from "@/components/site/problem";
import { Solution } from "@/components/site/solution";
import { Testimonials } from "@/components/site/testimonials";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Problem />
      <Solution />
      <Pricing />
      <Testimonials />
      <ContactSection />
    </>
  );
}

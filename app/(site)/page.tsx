import { ClosingCta } from "@/components/site/closing-cta";
import { FaqSection } from "@/components/site/faq-section";
import { GuidesBand } from "@/components/site/guides-band";
import { Hero } from "@/components/site/hero";
import { HowItWorks } from "@/components/site/how-it-works";
import { KnowBefore } from "@/components/site/know-before";
import { OfficesRow } from "@/components/site/offices-row";
import { Problem } from "@/components/site/problem";
import { Reveal } from "@/components/site/reveal";
import { TrustSection } from "@/components/site/trust-section";

export default function HomePage() {
  return (
    <div className="bg-[#FEF5EC] text-[#1E1916]">
      <Hero />
      <Reveal>
        <Problem />
      </Reveal>
      <Reveal delay={40}>
        <HowItWorks />
      </Reveal>
      <Reveal delay={40}>
        <KnowBefore />
      </Reveal>
      <Reveal delay={40}>
        <TrustSection />
      </Reveal>
      <Reveal delay={40}>
        <GuidesBand />
      </Reveal>
      <Reveal delay={40}>
        <OfficesRow />
      </Reveal>
      <Reveal delay={40}>
        <FaqSection />
      </Reveal>
      <Reveal delay={40}>
        <ClosingCta />
      </Reveal>
    </div>
  );
}

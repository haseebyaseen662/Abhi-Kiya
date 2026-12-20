import { ClosingCta } from "@/components/site/closing-cta";
import { FaqSection } from "@/components/site/faq-section";
import { GuidesBand } from "@/components/site/guides-band";
import { Hero } from "@/components/site/hero";
import { HowItWorks } from "@/components/site/how-it-works";
import { KnowBefore } from "@/components/site/know-before";
import { OfficesRow } from "@/components/site/offices-row";
import { Problem } from "@/components/site/problem";
import { TrustSection } from "@/components/site/trust-section";

export default function HomePage() {
  return (
    <div className="bg-[#FEF5EC] text-[#1E1916]">
      <Hero />
      <Problem />
      <HowItWorks />
      <KnowBefore />
      <TrustSection />
      <GuidesBand />
      <OfficesRow />
      <FaqSection />
      <ClosingCta />
    </div>
  );
}

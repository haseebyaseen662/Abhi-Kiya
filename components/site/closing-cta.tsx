import { LandingButton } from "@/components/site/landing-button";

export function ClosingCta() {
  return (
    <section className="bg-[#1E1916]">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center gap-5 px-5 py-16 text-center lg:px-6 lg:py-20">
        <h2 className="text-[2rem] leading-tight font-extrabold tracking-[-0.03em] text-white sm:text-[2.6rem]">
          Visit once. <span className="text-[#FF8A3D]">Go prepared.</span>
        </h2>
        <p className="text-[16px] text-white/80">Ask someone who just did it.</p>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <LandingButton href="/register?role=seeker" className="w-full sm:w-auto">
            Find a guide
          </LandingButton>
          <LandingButton href="/register?role=guide" variant="light" className="w-full sm:w-auto">
            Become a guide
          </LandingButton>
        </div>
      </div>
    </section>
  );
}

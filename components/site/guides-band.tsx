import { LandingButton } from "@/components/site/landing-button";

export function GuidesBand() {
  return (
    <section id="for-guides" className="scroll-mt-24 bg-[#C64F00]">
      <div className="mx-auto grid w-full max-w-[1120px] items-center gap-6 px-5 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-6 lg:py-12">
        <div className="flex flex-col items-start gap-5">
          <h2 className="text-[2rem] leading-[1.1] font-extrabold tracking-[-0.03em] text-white sm:text-[2.5rem]">
            Visited last week? Earn from{" "}
            <br className="hidden lg:block" />
            it.
          </h2>
          <p className="max-w-xl text-[16px] leading-7 text-white/90">
            Share what you learned at the counter and earn Rs 40 for every person you guide. It is your experience, so
            there is nothing to buy or stock.
          </p>
          <LandingButton href="/register?role=guide" variant="light">
            Become a guide
          </LandingButton>
        </div>
        <div className="rounded-[22px] bg-white p-5 sm:p-6">
          <p className="mb-4 text-[14px] font-semibold text-[#1E1916]">Every Rs 50 booking</p>
          <div className="flex overflow-hidden rounded-xl">
            <div className="flex h-12 flex-[4] items-center justify-center bg-[#C64F00] text-[14px] font-bold text-white">
              Guide Rs 40
            </div>
            <div className="flex h-12 flex-1 items-center justify-center bg-[#F3EBE3] text-[13px] font-semibold text-[#1E1916]">
              App Rs 10
            </div>
          </div>
          <p className="mt-3 text-[13px] text-[#6F675F]">The app keeps a small fee to run the service.</p>
        </div>
      </div>
    </section>
  );
}

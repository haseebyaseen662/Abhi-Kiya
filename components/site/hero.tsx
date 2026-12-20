import { Check, Lock } from "lucide-react";

import { LandingButton } from "@/components/site/landing-button";

const guides = [
  { initial: "S", name: "Sara K.", detail: "New passport, visited 9 days ago" },
  { initial: "B", name: "Bilal A.", detail: "CNIC renewal, visited 3 days ago" },
  { initial: "H", name: "Hina R.", detail: "Child passport, visited 21 days ago" },
] as const;

const offices = ["NADRA", "Passport", "Excise", "Electricity"] as const;

export function Hero() {
  return (
    <section className="bg-[#FEF5EC]">
      <div className="mx-auto grid w-full max-w-[1120px] items-center gap-8 px-5 py-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:px-6 lg:py-10">
        <div className="flex flex-col items-start gap-5 lg:gap-6">
          <p className="text-[13px] font-semibold text-[#C64F00] sm:text-[14px]">
            For anyone visiting a government office
          </p>
          <h1 className="text-[2.6rem] leading-[1.05] font-extrabold tracking-[-0.04em] text-[#1E1916] sm:text-[3.4rem] lg:text-[4rem]">
            Talk to someone
            <br />
            <span className="text-[#C64F00]">
              who was just
              <br />
              there.
            </span>
          </h1>
          <p className="max-w-[34rem] text-[16px] leading-7 text-[#6F675F] sm:text-[17px] sm:leading-8">
            Abhi Kiya connects you with a person who visited the same office last week. They guide you through the papers,
            fees and steps, so you only visit once.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <LandingButton href="/register?role=seeker" className="w-full sm:w-auto">
              Find a guide
            </LandingButton>
            <LandingButton href="/register?role=guide" variant="secondary" className="w-full sm:w-auto">
              Become a guide
            </LandingButton>
          </div>
          <ul className="flex flex-col gap-2 text-[13px] text-[#6F675F] sm:flex-row sm:gap-5">
            <li className="flex items-center gap-2">
              <Check className="size-4 text-[#C64F00]" strokeWidth={2.4} />
              Rs 50 per booking
            </li>
            <li className="flex items-center gap-2">
              <Check className="size-4 text-[#C64F00]" strokeWidth={2.4} />
              Money held until your visit
            </li>
          </ul>
        </div>

        <div className="hero-depth relative mx-auto w-full max-w-[520px] pb-8 lg:pb-6">
          <div className="hero-mock overflow-hidden rounded-[22px] border border-[#E8D9CB] bg-[#F7F1EA] shadow-[0_28px_60px_rgba(80,48,20,0.16)]">
            <div className="flex items-center gap-2 border-b border-[#E8D9CB] bg-[#F3EBE3] px-4 py-3">
              <span className="size-2.5 rounded-full bg-[#FF5F57]" />
              <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
              <span className="size-2.5 rounded-full bg-[#28C840]" />
              <p className="flex-1 text-center text-[12px] text-[#8A8178]">abhikiya.app</p>
            </div>
            <div className="flex flex-col gap-3 p-4 sm:p-5">
              <p className="text-[15px] font-bold text-[#1E1916]">Which office are you visiting?</p>
              <div className="rounded-full border border-[#E4D5C6] bg-white px-4 py-2.5 text-[13px] text-[#A3988E]">
                Search office or service
              </div>
              <div className="flex flex-wrap gap-2">
                {offices.map((office) => (
                  <span
                    key={office}
                    className="rounded-full border border-[#E4D5C6] bg-white px-3 py-1.5 text-[12px] font-medium text-[#1E1916]"
                  >
                    {office}
                  </span>
                ))}
              </div>
              <ul className="flex flex-col gap-2.5">
                {guides.map((guide) => (
                  <li
                    key={guide.name}
                    className="flex items-center gap-3 rounded-2xl bg-white px-3 py-3 shadow-[0_1px_0_rgba(80,48,20,0.04)]"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#F3E0CF] text-[13px] font-bold text-[#C64F00]">
                      {guide.initial}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-bold text-[#1E1916]">{guide.name}</p>
                      <p className="truncate text-[12px] text-[#8A8178]">{guide.detail}</p>
                    </div>
                    <p className="text-[13px] font-bold text-[#C64F00]">Rs 50</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="hero-float absolute bottom-0 left-3 flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 shadow-[0_16px_34px_rgba(80,48,20,0.18)] sm:left-0">
            <span className="grid size-8 place-items-center rounded-full bg-[#FEF5EC] text-[#C64F00]">
              <Lock className="size-4" strokeWidth={2.2} />
            </span>
            <p className="text-[12px] leading-4 font-semibold text-[#1E1916]">
              Rs 50 held
              <br />
              until your visit
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

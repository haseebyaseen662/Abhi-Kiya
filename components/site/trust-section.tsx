import { Lock, RefreshCcw, ShieldCheck, UserRound } from "lucide-react";

const rules = [
  {
    title: "Money held",
    body: "Your Rs 50 stays with the app until after your visit.",
    icon: Lock,
  },
  {
    title: "Problem? Money back",
    body: "Report an issue and Rs 25 comes back to you.",
    icon: RefreshCcw,
  },
  {
    title: "Proof of visit",
    body: "Guides show they visited recently before going live.",
    icon: ShieldCheck,
  },
  {
    title: "No agents",
    body: "Guides only explain. They never handle your documents.",
    icon: UserRound,
  },
] as const;

export function TrustSection() {
  return (
    <section id="safety" className="scroll-mt-24 bg-[#FEF5EC]">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center gap-10 px-5 py-16 lg:px-6 lg:py-20">
        <div className="flex max-w-2xl flex-col items-center gap-3 text-center">
          <h2 className="text-[1.85rem] font-extrabold tracking-[-0.03em] text-[#1E1916] sm:text-[2.35rem]">
            Built to be trusted
          </h2>
          <p className="text-[16px] text-[#6F675F]">Simple rules that protect both sides.</p>
        </div>
        <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rules.map((rule) => (
            <article key={rule.title} className="flex flex-col gap-3 rounded-[22px] bg-white p-5 shadow-[0_8px_24px_rgba(80,48,20,0.04)]">
              <span className="grid size-10 place-items-center rounded-xl bg-[#FEF5EC] text-[#C64F00]">
                <rule.icon className="size-5" strokeWidth={2} />
              </span>
              <h3 className="text-[16px] font-extrabold text-[#1E1916]">{rule.title}</h3>
              <p className="text-[14px] leading-6 text-[#6F675F]">{rule.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

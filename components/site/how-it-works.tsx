import { FileText, Search, UserRound } from "lucide-react";

const steps = [
  {
    step: "Step 1",
    title: "Pick your office",
    body: "Choose NADRA, passport, excise or electricity, and see guides who went there recently.",
    icon: Search,
  },
  {
    step: "Step 2",
    title: "Book a guide",
    body: "Pick someone who visited last week. Pay Rs 50 and the app holds the money.",
    icon: UserRound,
  },
  {
    step: "Step 3",
    title: "Go prepared",
    body: "Get their checklist, ask questions in chat, then visit once.",
    icon: FileText,
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 bg-[#FEF5EC]">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-5 py-10 lg:px-6 lg:py-12">
        <div className="flex flex-col gap-2">
          <h2 className="text-[1.85rem] font-extrabold tracking-[-0.03em] text-[#1E1916] sm:text-[2.35rem]">How it works</h2>
          <p className="text-[16px] text-[#6F675F]">Three simple steps, all on the website.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {steps.map((item) => (
            <article key={item.step} className="flex flex-col gap-4 rounded-[22px] bg-white p-5 shadow-[0_8px_24px_rgba(80,48,20,0.04)] sm:p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-[#FEF5EC] text-[#C64F00]">
                <item.icon className="size-5" strokeWidth={2} />
              </span>
              <div className="flex flex-col gap-2">
                <p className="text-[13px] font-semibold text-[#C64F00]">{item.step}</p>
                <h3 className="text-[20px] font-extrabold tracking-tight text-[#1E1916]">{item.title}</h3>
                <p className="text-[14px] leading-6 text-[#6F675F]">{item.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

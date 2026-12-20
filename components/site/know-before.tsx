import { Check, FileText, MessageCircle, ShieldCheck } from "lucide-react";

const points = [
  {
    title: "A checklist from someone who went",
    body: "Papers, fees and steps, written by a real recent visitor.",
    icon: FileText,
  },
  {
    title: "Chat before you go",
    body: "Ask what time to arrive or which counter to visit.",
    icon: MessageCircle,
  },
  {
    title: "Rate the help",
    body: "Reviews keep guides honest and help the next person choose.",
    icon: ShieldCheck,
  },
] as const;

const checklist = ["Original CNIC", "CNIC copy", "Paid fee receipt"] as const;

export function KnowBefore() {
  return (
    <section className="bg-white">
      <div className="mx-auto grid w-full max-w-[1120px] items-center gap-8 px-5 py-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10 lg:px-6 lg:py-12">
        <div className="flex flex-col gap-8">
          <h2 className="text-[1.85rem] font-extrabold tracking-[-0.03em] text-[#1E1916] sm:text-[2.35rem]">
            Know before you go.
          </h2>
          <ul className="flex flex-col gap-6">
            {points.map((point) => (
              <li key={point.title} className="flex items-start gap-3">
                <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-[#FEF5EC] text-[#C64F00]">
                  <point.icon className="size-4" strokeWidth={2.1} />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="text-[16px] font-extrabold text-[#1E1916]">{point.title}</h3>
                  <p className="text-[14px] leading-6 text-[#6F675F]">{point.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="checklist-depth rounded-[24px] border border-[#EFE4D8] bg-white p-4 shadow-[0_24px_50px_rgba(80,48,20,0.14)] sm:p-5">
          <div className="mb-4 flex items-center gap-3 border-b border-[#F1E6DB] pb-4">
            <span className="grid size-10 place-items-center rounded-full bg-[#C64F00] text-[14px] font-bold text-white">S</span>
            <div>
              <p className="text-[15px] font-bold text-[#1E1916]">Sara K.</p>
              <p className="text-[12px] text-[#8A8178]">New passport, visited 9 days ago</p>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <p className="w-fit max-w-[85%] rounded-2xl rounded-tl-md bg-[#F4EEE8] px-3.5 py-2.5 text-[13px] text-[#1E1916]">
              Hi Ali! My checklist is below.
            </p>
            <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-md bg-[#C64F00] px-3.5 py-2.5 text-[13px] text-white">
              What time should I reach?
            </p>
            <p className="w-fit max-w-[85%] rounded-2xl rounded-tl-md bg-[#F4EEE8] px-3.5 py-2.5 text-[13px] text-[#1E1916]">
              Before 9 am. The line is shorter.
            </p>
            <div className="mt-1 rounded-2xl bg-[#FEF5EC] p-4">
              <p className="mb-3 text-[13px] font-bold text-[#1E1916]">Sara’s checklist (example)</p>
              <ul className="flex flex-col gap-2">
                {checklist.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-[13px] text-[#1E1916]">
                    <Check className="size-4 text-[#C64F00]" strokeWidth={2.4} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

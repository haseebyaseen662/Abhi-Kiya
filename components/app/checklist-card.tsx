import { Check } from "lucide-react";

import { checklistAdTitle, type ChecklistShare } from "@/lib/checklist-message";
import { cn } from "@/lib/utils";

export function ChecklistCard({ share, mine = false }: { share: ChecklistShare; mine?: boolean }) {
  return (
    <div
      className={cn(
        "checklist-card w-full max-w-[18rem] rounded-[1.3rem] border p-3 shadow-[0_14px_28px_-18px_rgba(80,48,20,0.45)]",
        mine ? "border-primary/30 bg-[#fff7f0] text-foreground" : "border-[#ead7c4] bg-white text-foreground",
      )}
    >
      <p className="text-[11px] font-semibold tracking-[0.12em] text-primary uppercase">Shared checklist</p>
      <p className="mt-1 text-sm font-bold">{checklistAdTitle(share)}</p>
      {share.guideName ? <p className="text-xs text-muted-foreground">From {share.guideName}</p> : null}
      <ul className="mt-3 flex flex-col gap-1.5">
        {share.items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-sm leading-5">
            <Check className="mt-0.5 size-3.5 shrink-0 text-primary" strokeWidth={2.4} />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

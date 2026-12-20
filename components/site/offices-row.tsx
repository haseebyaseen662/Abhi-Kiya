import Link from "next/link";

const offices = ["NADRA", "Passport office", "Excise office", "Electricity office", "More coming soon"] as const;

export function OfficesRow() {
  return (
    <section id="offices" className="scroll-mt-24 bg-white">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center gap-5 px-5 py-10 lg:px-6 lg:py-12">
        <h2 className="text-center text-[1.7rem] font-extrabold tracking-[-0.03em] text-[#1E1916] sm:text-[2.15rem]">
          Start with the offices people visit most
        </h2>
        <ul className="flex flex-wrap items-center justify-center gap-2.5">
          {offices.map((office) => (
            <li key={office}>
              {office === "More coming soon" ? (
                <span className="inline-flex min-h-11 items-center rounded-full border border-[#E4D5C6] bg-white px-4 text-[14px] font-medium text-[#6F675F]">
                  {office}
                </span>
              ) : (
                <Link
                  href="/register?role=seeker"
                  className="inline-flex min-h-11 items-center rounded-full border border-[#E4D5C6] bg-white px-4 text-[14px] font-medium text-[#1E1916] hover:border-[#C64F00] hover:text-[#C64F00]"
                >
                  {office}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

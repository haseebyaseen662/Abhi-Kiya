const problems = [
  {
    n: "1",
    title: "You find out at the counter",
    body: "After hours in the line, you learn a paper was missing.",
  },
  {
    n: "2",
    title: "Information is scattered",
    body: "Official lists are one thing. Real tips are hard to find.",
  },
  {
    n: "3",
    title: "Some people pay agents",
    body: "Just to learn which papers to bring and where to go.",
  },
] as const;

export function Problem() {
  return (
    <section className="bg-white">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col items-center gap-10 px-5 py-16 lg:px-6 lg:py-20">
        <div className="flex w-full flex-col items-center gap-3 text-center">
          <h2 className="text-[1.85rem] leading-tight font-extrabold tracking-[-0.03em] text-[#1E1916] sm:text-[2.35rem] lg:whitespace-nowrap">
            One missing paper can cost you a whole day.
          </h2>
          <p className="text-[16px] text-[#6F675F]">Going to an office should not feel like guessing.</p>
        </div>
        <div className="grid w-full gap-4 md:grid-cols-3">
          {problems.map((item) => (
            <article key={item.n} className="flex flex-col gap-3 rounded-[22px] bg-[#FEF5EC] p-5 sm:p-6">
              <span className="grid size-8 place-items-center rounded-full bg-[#C64F00] text-[14px] font-bold text-white">
                {item.n}
              </span>
              <h3 className="text-[18px] font-extrabold tracking-tight text-[#1E1916]">{item.title}</h3>
              <p className="text-[14px] leading-6 text-[#6F675F]">{item.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

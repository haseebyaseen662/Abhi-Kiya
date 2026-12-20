const faqs = [
  {
    q: "What is Abhi Kiya?",
    a: "A website that connects you with someone who visited the same government office recently, so they can guide you through the papers, fees and steps.",
  },
  {
    q: "Who are the guides?",
    a: "Ordinary people who visited in the last few weeks and share what they saw. They never handle your documents.",
  },
  {
    q: "How much does it cost?",
    a: "A booking is Rs 50. The guide earns Rs 40 and the app keeps Rs 10.",
  },
  {
    q: "What if the advice was wrong?",
    a: "Tap Problem after your visit and Rs 25 comes back to you.",
  },
  {
    q: "Is my money safe?",
    a: "The app holds your payment until after your visit.",
  },
  {
    q: "Does this replace official websites?",
    a: "No. Check official requirements too. Abhi Kiya adds what people really saw at the counter.",
  },
] as const;

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-24 bg-[#FEF5EC]">
      <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-6 px-5 py-10 lg:px-6 lg:py-12">
        <h2 className="text-center text-[1.85rem] font-extrabold tracking-[-0.03em] text-[#1E1916] sm:text-[2.35rem]">
          Questions, answered
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {faqs.map((item) => (
            <article key={item.q} className="rounded-[22px] bg-white p-5 shadow-[0_8px_24px_rgba(80,48,20,0.04)] sm:p-6">
              <h3 className="text-[16px] font-extrabold text-[#1E1916]">{item.q}</h3>
              <p className="mt-2 text-[14px] leading-6 text-[#6F675F]">{item.a}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

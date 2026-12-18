export function SectionHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
      <p className="text-sm font-semibold tracking-[0.16em] text-primary uppercase">{eyebrow}</p>
      <h2 className="text-3xl font-extrabold tracking-tight text-balance sm:text-5xl">{title}</h2>
      {children ? <p className="text-lg text-pretty text-muted-foreground">{children}</p> : null}
    </div>
  );
}

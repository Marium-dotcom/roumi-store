export function SectionHeading({
  id,
  title,
  text,
  action,
}: {
  id: string;
  title: React.ReactNode;
  text?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5 lg:mb-12">
      <div>
        <h2 id={id} className="font-serif text-[2.35rem] leading-[1.05] tracking-tight sm:text-5xl lg:text-[3.5rem]">
          {title}
        </h2>
        {text && <p className="mt-3 max-w-md text-secondary-ink">{text}</p>}
      </div>
      {action}
    </div>
  );
}

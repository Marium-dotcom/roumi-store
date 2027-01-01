import { Bow } from "@/components/brand/decor";

export function EmptyState({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-soft">
        <Bow className="w-10 text-primary" />
      </span>
      <p className="mt-6 font-serif text-2xl">{title}</p>
      <p className="mb-7 mt-2 max-w-xs text-secondary-ink">{text}</p>
      {children}
    </div>
  );
}

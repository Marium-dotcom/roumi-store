"use client";

export interface ChipOption {
  value: string;
  label: string;
}

export function FilterChips({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="min-h-11 shrink-0 rounded-full border border-line bg-white px-5 text-sm font-medium transition-colors hover:border-primary hover:text-deep aria-pressed:border-deep aria-pressed:bg-deep aria-pressed:text-white"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

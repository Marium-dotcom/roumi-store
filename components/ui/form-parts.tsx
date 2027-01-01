import { ChevronDown } from "lucide-react";

type FormFieldProps = { name: string; label: string; hint?: string; error?: string } & Pick<
  React.ComponentProps<"input">,
  "type" | "autoComplete" | "maxLength" | "defaultValue" | "value" | "onChange" | "placeholder" | "autoFocus" | "inputMode" | "required"
>;

export function FormField({ name, label, hint, error, required = true, ...input }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-medium">
        {label}
      </label>
      <input
        {...input}
        id={name}
        name={name}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${name}-note` : undefined}
        className="h-13 w-full rounded-full border border-line bg-white px-5 transition-colors hover:border-primary aria-invalid:border-deep"
      />
      <FieldNote name={name} hint={hint} error={error} />
    </div>
  );
}

export function FormMessage({ children }: { children?: React.ReactNode }) {
  return (
    <p role="alert" className="text-sm font-medium text-deep empty:hidden">
      {children}
    </p>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-2 min-h-13 rounded-full bg-deep px-8 font-semibold text-white shadow-petal transition-colors duration-300 hover:bg-ink disabled:opacity-60"
    >
      {children}
    </button>
  );
}

interface FieldProps {
  name: string;
  label: string;
  hint?: string;
  error?: string;
}

function FieldNote({ name, hint, error }: Omit<FieldProps, "label">) {
  const note = error ?? hint;
  if (!note) return null;
  return (
    <p id={`${name}-note`} className={`mt-2 px-5 text-sm ${error ? "font-medium text-deep" : "text-secondary-ink"}`}>
      {note}
    </p>
  );
}

export function SelectField({
  name,
  label,
  hint,
  error,
  ...select
}: FieldProps & Pick<React.ComponentProps<"select">, "value" | "onChange" | "children">) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-medium">
        {label}
      </label>
      <div className="relative">
        <select
          {...select}
          id={name}
          name={name}
          aria-invalid={Boolean(error)}
          aria-describedby={error || hint ? `${name}-note` : undefined}
          className="h-13 w-full appearance-none text-ellipsis rounded-full border border-line bg-white pl-5 pr-12 transition-colors hover:border-primary aria-invalid:border-deep"
        />
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-5 top-1/2 size-4 -translate-y-1/2 text-deep" />
      </div>
      <FieldNote name={name} hint={hint} error={error} />
    </div>
  );
}

export function TextAreaField({
  name,
  label,
  hint,
  error,
  ...textarea
}: FieldProps & Pick<React.ComponentProps<"textarea">, "value" | "onChange" | "rows" | "maxLength">) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-medium">
        {label}
      </label>
      <textarea
        {...textarea}
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error || hint ? `${name}-note` : undefined}
        className="block w-full rounded-3xl border border-line bg-white px-5 py-3.5 transition-colors hover:border-primary aria-invalid:border-deep"
      />
      <FieldNote name={name} hint={hint} error={error} />
    </div>
  );
}

export function Checkbox({
  name,
  label,
  hint,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer gap-3 py-2">
      <input
        type="checkbox"
        name={name}
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 size-5 shrink-0 accent-deep"
      />
      <span>
        <span className="block font-medium">{label}</span>
        <span className="block text-sm text-secondary-ink">{hint}</span>
      </span>
    </label>
  );
}

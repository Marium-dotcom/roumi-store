type FormFieldProps = { name: string; label: string; hint?: string; error?: string } & Pick<
  React.ComponentProps<"input">,
  "type" | "autoComplete" | "maxLength" | "defaultValue" | "value" | "onChange" | "placeholder" | "autoFocus"
>;

export function FormField({ name, label, hint, error, ...input }: FormFieldProps) {
  const note = error ?? hint;
  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-medium">
        {label}
      </label>
      <input
        {...input}
        id={name}
        name={name}
        required
        aria-invalid={Boolean(error)}
        aria-describedby={note ? `${name}-note` : undefined}
        className="h-13 w-full rounded-full border border-line bg-white px-5 transition-colors hover:border-primary aria-invalid:border-deep"
      />
      {note && (
        <p id={`${name}-note`} className={`mt-2 px-5 text-sm ${error ? "font-medium text-deep" : "text-secondary-ink"}`}>
          {note}
        </p>
      )}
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

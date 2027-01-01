type DecorProps = { className?: string };

/** The Roumi bow, used as the brand mark across the site. */
export function Bow({ className }: DecorProps) {
  return (
    <svg viewBox="0 0 64 52" aria-hidden="true" className={className} fill="currentColor">
      <path d="M29 20C22 8 8 3 6 11c-1 6 0 14 4 18 4 4 14-1 19-8Z" />
      <path d="M35 20c7-12 21-17 23-9 1 6 0 14-4 18-4 4-14-1-19-8Z" />
      <path d="M28 26 15 48l9-4 4 6 5-22Zm8 0 13 22-9-4-4 6-5-22Z" opacity=".72" />
      <rect x="25.5" y="14" width="13" height="15" rx="5.5" />
    </svg>
  );
}

/** Four-point sparkle. Position and colour it with className. */
export function Sparkle({ className }: DecorProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12C7.2 11.1 11.1 7.2 12 0Z" />
    </svg>
  );
}

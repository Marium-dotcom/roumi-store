import type { socials } from "@/data/site";

type SocialName = (typeof socials)[number]["name"];

/** lucide-react no longer ships brand logos, so the three we need live here. */
const paths: Record<SocialName, React.ReactNode> = {
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.2" cy="6.8" r=".6" fill="currentColor" />
    </g>
  ),
  TikTok: (
    <path
      fill="currentColor"
      d="M16 3c.3 2.3 1.7 3.9 4 4.1v3.1a7.3 7.3 0 0 1-4-1.2v6.3A5.9 5.9 0 1 1 10.1 9.4l.9.1v3.2a2.7 2.7 0 1 0 1.9 2.6V3H16Z"
    />
  ),
  Facebook: (
    <path
      fill="currentColor"
      d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"
    />
  ),
};

export function SocialIcon({ name, className }: { name: SocialName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      {paths[name]}
    </svg>
  );
}

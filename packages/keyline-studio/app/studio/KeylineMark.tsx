import { useId } from "react";

/**
 * The Keyline mark: crop marks around a token. The marks are currentColor, so
 * they follow the text color into dark mode; the token keeps its gradient.
 * The source of truth is keyline-docs/scripts/brand/keyline-mark.svg.
 */
export function KeylineMark({ size = 32, title }: { size?: number; title?: string }) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f9b8e" />
          <stop offset="1" stopColor="#7c5cd6" />
        </linearGradient>
      </defs>
      <path
        d="M9 21V9h12M43 9h12v12M55 43v12H43M21 55H9V43"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="21" y="21" width="22" height="22" rx="6" fill={`url(#${id})`} />
    </svg>
  );
}

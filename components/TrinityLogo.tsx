interface Props {
  className?: string;
}

/**
 * Trinity Automation triangle logo — stylized gold triangle mark.
 * Inline SVG for consistent rendering with no external image dependency.
 */
export function TrinityLogo({ className }: Props) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Trinity Automation"
    >
      <path
        d="M20 4 L36 32 L4 32 Z"
        stroke="var(--gold)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M20 12 L29 28 L11 28 Z"
        stroke="var(--gold)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

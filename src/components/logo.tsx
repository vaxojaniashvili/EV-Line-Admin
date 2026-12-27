/** The same drawing as the app's logo. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 20 100 66" className={className} fill="currentColor" aria-hidden>
      <path
        d="M8 62C8 43 24 31 43 31C56 31 64 37 72 48C86 50 92 54 92 63"
        fill="none"
        stroke="currentColor"
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={25} cy={69} r={9} />
      <circle cx={75} cy={69} r={9} />
      <path
        d="M54 41L36 62H47.5L43 80L63 57H51.5Z"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Wordmark: the orange line is a step deck in profile, short upper deck then the long lower one. */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3.5 ${className}`}>
      <svg viewBox="0 0 58 34" className="h-8 w-auto" fill="none" aria-hidden>
        <path d="M2 7h16v11h38" stroke="#E87524" strokeWidth="6" />
        <circle cx="38" cy="28" r="4.5" fill="#171717" /><circle cx="50" cy="28" r="4.5" fill="#171717" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="font-head text-[1.5rem] leading-[0.85] font-bold tracking-tight text-ink">DNS</span>
        <span className="label mt-1.5 text-[0.6rem] text-graphite">Logistics Inc</span>
      </span>
    </span>
  );
}

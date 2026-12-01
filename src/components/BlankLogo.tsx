export function BlankLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="none" stroke="currentColor" strokeWidth="4.5" aria-label="Blank">
      <path d="M74 5H5v91h93V36" strokeLinecap="square" />
    </svg>
  );
}

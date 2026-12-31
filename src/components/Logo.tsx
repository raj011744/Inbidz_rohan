/** Rohan's mark: an R whose bowl is a 3:2 canvas holding the next, smaller canvas. Decorative beside his name. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="4 2 41 44" aria-hidden className={className}>
      <path fill="currentColor" fillRule="evenodd" d="M6 4h36v24H28.5L43 44h-8.6L20 28h-8v16H6zM12 8v16h24V8z" />
      <path className="fill-copper" d="M18 12h12v8H18z" />
    </svg>
  );
}

type Fact = string | number | null | undefined | false;

/**
 * A row of short facts (year, rating, runtime, genres) separated by small
 * dots drawn in CSS rather than typed middle dots, so screen readers read
 * a clean list and the spacing stays even. Empty facts are dropped.
 */
export function FactList({ facts, className = "" }: { facts: Fact[]; className?: string }) {
  const shown = facts.filter((fact): fact is string | number => fact !== null && fact !== undefined && fact !== false && fact !== "");
  if (shown.length === 0) return null;
  return (
    <ul className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-muted tabular-nums ${className}`}>
      {shown.map((fact, i) => (
        <li key={`${fact}-${i}`} className="flex items-center gap-3">
          {i > 0 && <span aria-hidden="true" className="size-1 rounded-full bg-ink/35" />}
          {fact}
        </li>
      ))}
    </ul>
  );
}

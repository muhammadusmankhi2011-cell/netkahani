import Link from "next/link";

type ShelfHeadingProps = {
  id: string;
  title: string;
  description?: string;
  /** Optional "see all" link, aligned to the heading's baseline on the right. */
  link?: { href: string; label: string };
  as?: "h2" | "h3";
};

/**
 * The one heading pattern for shelves: a serif title with an optional line
 * under it, and an optional link on the right that shares the title's
 * baseline. Used by every row type so they all read as one family.
 */
export function ShelfHeading({ id, title, description, link, as: Heading = "h2" }: ShelfHeadingProps) {
  return (
    <div className="gutter flex items-end justify-between gap-6">
      <div className="min-w-0">
        <Heading id={id} className="font-display text-row-title font-semibold text-balance text-ink">
          {title}
        </Heading>
        {description && <p className="mt-1 max-w-2xl text-sm leading-relaxed text-pretty text-ink-muted">{description}</p>}
      </div>
      {link && (
        <Link href={link.href} className="nk-link inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-ink/90 hover:text-ink">
          {link.label}
        </Link>
      )}
    </div>
  );
}

import Link from "next/link";
import { BrandMark } from "./BrandMark";

type LogoProps = {
  /** Show the Urdu کہانی accent (hidden on the smallest screens either way). */
  withUrdu?: boolean;
};

/** Brand mark plus the typeset wordmark. Links home. */
export function Logo({ withUrdu = true }: LogoProps) {
  return (
    <Link
      href="/"
      aria-label="NetKahani, home"
      className="group inline-flex min-h-11 items-center gap-2.5 rounded-lg"
    >
      <BrandMark className="h-8 w-auto shrink-0 transition-transform duration-300 ease-(--ease-out-soft) group-hover:-translate-y-0.5" />
      <span translate="no" className="font-display text-[1.375rem] leading-none font-semibold tracking-[-0.01em] text-ink">
        NetKahani
      </span>
      {withUrdu && (
        // Decorative echo of the name; the link's aria-label already says it.
        <span
          lang="ur"
          aria-hidden="true"
          className="hidden font-urdu text-base leading-none text-gold-soft sm:inline"
        >
          کہانی
        </span>
      )}
    </Link>
  );
}

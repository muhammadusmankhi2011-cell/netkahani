import { Logo } from "@/components/layout/Logo";

export default function HomePage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-24 sm:px-8">
      <Logo />
      <p lang="ur" className="font-urdu text-4xl leading-[2] text-gold-soft">
        کہانی
      </p>
      <h1 className="font-display text-5xl font-semibold tracking-tight">
        Every story starts with a trailer.
      </h1>
      <p className="mt-4 max-w-prose text-ink-muted">
        Theme check: Fraunces headings, Instrument Sans body, Nastaliq accent.
      </p>
    </section>
  );
}

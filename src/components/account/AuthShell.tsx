import { Suspense, type ReactNode } from "react";
import { SceneBackdrop } from "@/components/browse/scene/SceneBackdrop";
import { seedOf } from "@/lib/art-pool";
import { PosterCollage } from "./PosterCollage";

type AuthShellProps = {
  /** A small label on a marquee board above the heading. */
  kicker: string;
  title: string;
  lede?: ReactNode;
  /** The warm line under the poster wall. */
  line?: string;
  children: ReactNode;
};

/**
 * One frame for every account page (sign in, sign up, reset, "check your email"...): the dusk
 * backdrop behind the header area, the form in a signboard panel on the left, and a wall of real
 * posters on the right (desktop). The panel's height is set by its content, and the fields reserve
 * room for their messages, so nothing jumps while the person types.
 */
export function AuthShell({ kicker, title, lede, line = "Save the trailers you want to see tonight.", children }: AuthShellProps) {
  return (
    <div className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <SceneBackdrop mood="dusk" seed={seedOf(title)} priority drift={false} />
        <div className="absolute inset-0 bg-midnight/55" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-b from-transparent to-midnight" />
      </div>
      <div className="gutter mx-auto grid max-w-[1200px] items-center gap-14 pt-28 pb-20 lg:min-h-[min(100svh,56rem)] lg:grid-cols-[minmax(0,29rem)_1fr] lg:gap-20 lg:pt-32">
        <section aria-labelledby="account-heading" className="nk-panel animate-rise p-6 sm:p-9">
          <p className="nk-board text-[0.6875rem]">{kicker}</p>
          <h1 id="account-heading" className="mt-4 font-display text-[clamp(1.875rem,4vw,2.5rem)] leading-tight font-semibold tracking-[-0.01em] text-balance text-ink">{title}</h1>
          {lede && <p className="mt-2 mb-6 text-base leading-relaxed text-pretty text-ink/80">{lede}</p>}
          {!lede && <div className="mb-6" />}
          {children}
        </section>
        <Suspense fallback={null}>
          <PosterCollage line={line} />
        </Suspense>
      </div>
    </div>
  );
}

/** The panel's shape while a page waits for its address details, so the page does not jump. */
export function AuthShellSkeleton({ title }: { title: string }) {
  return (
    <AuthShell kicker="One moment" title={title}>
      <div role="status">
        <span className="sr-only">Loading…</span>
        <div aria-hidden="true" className="grid gap-4">
          <div className="nk-skeleton h-12 rounded-sm" />
          <div className="nk-skeleton h-12 rounded-sm" />
          <div className="nk-skeleton h-12 rounded-sm" />
        </div>
      </div>
    </AuthShell>
  );
}

/** Shown on every account page while Supabase keys are missing: calm, and says exactly what to do. */
export function AccountsNotSetUp() {
  return (
    <AuthShell kicker="Setup needed" title="Accounts are not set up yet" lede="Everything else on NetKahani works without an account: browsing, search and trailers.">
      <div className="grid gap-4 text-sm leading-relaxed text-ink/85">
        <p>To turn accounts on, connect a free Supabase project:</p>
        <ol className="grid list-decimal gap-1.5 pl-5">
          <li>Create a project at supabase.com.</li>
          <li>Run the SQL files in <code className="text-gold-soft">supabase/migrations</code>.</li>
          <li>Put the project URL and anon key in <code className="text-gold-soft">.env.local</code>, then restart <code className="text-gold-soft">npm run dev</code>.</li>
        </ol>
        <p>
          The step-by-step guide is in the project&apos;s <code className="text-gold-soft">README.md</code>, under <strong className="font-semibold text-ink">&ldquo;Set up Supabase in 10 minutes&rdquo;</strong>.
        </p>
      </div>
    </AuthShell>
  );
}

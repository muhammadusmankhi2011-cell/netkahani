import { motion } from "motion/react";

/**
 * Light moving across a card face while it turns over: a warm sheen sweeps
 * across and the face dims as it goes edge-on, then both settle. It sits
 * inside each face, so it rotates with the card. Transform and opacity only.
 *
 * `initial={false}` means nothing plays on first render; the keyframes run
 * only when `flipped` changes. With `duration` 0 (reduced motion) it never
 * shows.
 */
export function FlipLight({ flipped, duration }: { flipped: boolean; duration: number }) {
  const sweep = flipped ? ["-110%", "110%"] : ["110%", "-110%"];
  const transition = { duration, ease: [0.65, 0, 0.35, 1] as const };
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
      <motion.div
        className="absolute inset-0 bg-midnight"
        initial={false}
        animate={{ opacity: flipped ? [0, 0.55, 0] : [0, 0.5, 0] }}
        transition={transition}
      />
      <motion.div
        className="absolute inset-y-0 -left-1/4 w-[150%] bg-[linear-gradient(105deg,transparent_35%,rgb(255_226_170/0.4)_50%,transparent_65%)]"
        initial={false}
        animate={{ x: sweep, opacity: [0, 1, 0] }}
        transition={transition}
      />
    </div>
  );
}

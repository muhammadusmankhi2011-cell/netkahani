import type { ReactNode } from "react";
import { Toran } from "./Toran";

/**
 * Everything below the hero sits on this "night" ground: midnight with a
 * maroon glow rising from the top (the last of the dusk) and a faint jali
 * lattice that fades out as you scroll, so the ornament stays near the
 * hand-over and the rows below stay clean. Standard tokens only (CLAUDE.md:
 * the dusk colours are for the hero).
 */
export function NightGround({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[1400px] overflow-hidden">
        {/* Maroon afterglow, strongest just under the garland. */}
        <div className="absolute inset-0 bg-[radial-gradient(70%_40%_at_50%_14%,rgb(122_22_48/0.36),transparent_75%),radial-gradient(35%_30%_at_12%_34%,rgb(122_22_48/0.16),transparent_70%)]" />
        {/* Jali lattice at a whisper, masked to fade in under the garland
            and out before the rows, which stay clean. */}
        <div className="nk-jali-texture absolute inset-0 opacity-[0.045] [mask-image:linear-gradient(to_bottom,transparent,black_8%,transparent_55%)]" />
      </div>
      {/* Hangs across the seam between the hero and the night ground. */}
      <Toran className="relative -mt-9" />
      {children}
    </div>
  );
}

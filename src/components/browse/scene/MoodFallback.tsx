import { MOODS, type MoodId } from "@/lib/art";
import { Accent } from "./Accents";

/** A mood's plain graded gradient with its accent, for places that cannot load a picture (client-only code such as the error page). */
export function MoodFallback({ mood }: { mood: MoodId }) {
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: MOODS[mood].fallback }}>
      <Accent mood={mood} />
    </div>
  );
}

import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import type { Title } from "@/types/title";

type PicksControlsProps = {
  titles: Title[];
  active: number;
  onPrevious: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
};

const square =
  "inline-flex size-11 items-center justify-center rounded-lg bg-maroon text-gold-soft transition-transform duration-200 ease-(--ease-out-soft) group-hover/arrow:-translate-y-px group-active/arrow:translate-y-px";

/**
 * Previous and Next (square buttons with labels) at the edges, and one line
 * per pick in the middle; the active line is longer and gold. Every control
 * is a real button with a name and a 44px target.
 */
export function PicksControls({ titles, active, onPrevious, onNext, onSelect }: PicksControlsProps) {
  return (
    <div className="gutter mt-8 flex items-center justify-between gap-4">
      <button type="button" onClick={onPrevious} className="group/arrow inline-flex items-center gap-3 rounded-lg text-sm font-medium text-ink/80">
        <span className={square}>
          <ArrowLeftIcon className="size-5" aria-hidden="true" />
        </span>
        <span className="hidden sm:inline">Previous</span>
        <span className="sr-only sm:hidden">Previous pick</span>
      </button>

      <ul className="flex items-center">
        {titles.map((title, index) => (
          <li key={title.id}>
            <button
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Pick ${index + 1}: ${title.title}`}
              aria-current={index === active ? "true" : undefined}
              className="group/dot flex h-11 w-8 items-center justify-center sm:w-12"
            >
              {/* The line grows (scaleX) rather than changing width, so only transform animates. */}
              <span className="h-0.5 w-6 origin-center scale-x-50 rounded-full bg-ink/35 transition-[transform,opacity] duration-300 ease-(--ease-out-soft) group-hover/dot:bg-ink/60 group-aria-[current=true]/dot:scale-x-100 group-aria-[current=true]/dot:bg-gold sm:w-9" />
            </button>
          </li>
        ))}
      </ul>

      <button type="button" onClick={onNext} className="group/arrow inline-flex items-center gap-3 rounded-lg text-sm font-medium text-ink/80">
        <span className="hidden sm:inline">Next</span>
        <span className="sr-only sm:hidden">Next pick</span>
        <span className={square}>
          <ArrowRightIcon className="size-5" aria-hidden="true" />
        </span>
      </button>
    </div>
  );
}

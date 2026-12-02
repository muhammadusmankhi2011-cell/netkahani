import Image from "next/image";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import { getTrending } from "@/lib/tmdb";

// Each poster leans a little and sits at its own height, like prints pinned on a wall.
const POSES = [
  "rotate-[-3deg] translate-y-2",
  "rotate-[2deg] -translate-y-4",
  "rotate-[-1.5deg] translate-y-6",
  "rotate-[2.5deg] -translate-y-1",
  "rotate-[-2deg] translate-y-5",
  "rotate-[1.5deg] -translate-y-3",
];

/**
 * The friendly side panel on the account pages: a wall of this week's real posters (TMDB, cached on the
 * server) and one warm line. Pure decoration for sighted visitors, so it is hidden from assistive tech
 * and from phones, where the form has the whole screen.
 */
export async function PosterCollage({ line }: { line: string }) {
  const titles = (await getTrending()).filter((title) => title.posterPath).slice(0, 6);
  if (titles.length === 0) return null;
  return (
    <div aria-hidden="true" className="relative hidden lg:block">
      <ul className="grid grid-cols-3 gap-4 xl:gap-6">
        {titles.map((title, index) => (
          <li key={`${title.mediaType}-${title.id}`} className={`relative aspect-2/3 overflow-hidden rounded-sm bg-surface shadow-[0_24px_40px_-18px_rgb(0_0_0/0.9)] ring-1 ring-ink/20 ${POSES[index % POSES.length]}`}>
            <Image src={tmdbImageUrl(title.posterPath, "w342") ?? ""} alt="" fill sizes="(min-width: 1280px) 14rem, 11rem" className="object-cover" />
            <span className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-b from-transparent to-midnight/70" />
          </li>
        ))}
      </ul>
      <p className="nk-board mt-10 text-sm tracking-[0.16em]">{line}</p>
    </div>
  );
}

import Image from "next/image";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import { PosterPlaceholder } from "./PosterPlaceholder";

type TitlePosterProps = {
  title: Title;
  alt: string;
  sizes: string;
  priority?: boolean;
  /** The TMDB file to resize from. Posters drawn wider than 250px need "w780" to stay sharp on retina. */
  source?: "w500" | "w780";
};

/** A real TMDB poster when available, with the existing illustrated fallback otherwise. */
export function TitlePoster({ title, alt, sizes, priority = false, source = "w500" }: TitlePosterProps) {
  const src = tmdbImageUrl(title.posterPath, source);
  if (!src) return <PosterPlaceholder title={title} />;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className="object-cover"
    />
  );
}

import Image from "next/image";
import { tmdbImageUrl } from "@/lib/tmdb-image";
import type { Title } from "@/types/title";
import { PosterPlaceholder } from "./PosterPlaceholder";

type TitlePosterProps = {
  title: Title;
  alt: string;
  sizes: string;
  priority?: boolean;
};

/** A real TMDB poster when available, with the existing illustrated fallback otherwise. */
export function TitlePoster({ title, alt, sizes, priority = false }: TitlePosterProps) {
  const src = tmdbImageUrl(title.posterPath, "w500");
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

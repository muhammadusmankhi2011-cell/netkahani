import { Hero } from "@/components/browse/hero/Hero";
import { FEATURED_TITLE } from "@/data/mock-titles";

export default function HomePage() {
  return (
    <>
      <Hero featured={FEATURED_TITLE} />
      {/* Temporary spacer so the navbar's scroll state can be checked; rows replace it. */}
      <div className="h-[60vh]" />
    </>
  );
}

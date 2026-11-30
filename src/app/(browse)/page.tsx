import { Hero } from "@/components/browse/hero/Hero";
import { NightGround } from "@/components/browse/NightGround";
import { PicksSection } from "@/components/browse/picks/PicksSection";
import { Row } from "@/components/browse/Row";
import { getHomeData } from "@/lib/tmdb";

// The scroll journey: the dusk hero, then a garland at the doorway, then the
// night ground: Tonight's picks on its stage, then the plain browse rows.
export default async function HomePage() {
  const { featuredTitle, featuredTrailer, tonightsPicks, rows } = await getHomeData();

  return (
    <>
      <Hero featured={featuredTitle} trailer={featuredTrailer} />
      <NightGround>
        <PicksSection titles={tonightsPicks} />
        <div className="flex flex-col gap-6 pb-16 md:gap-8">
          {rows.map((row) => (
            <Row key={row.id} id={row.id} heading={row.heading} titles={row.titles} />
          ))}
        </div>
      </NightGround>
    </>
  );
}

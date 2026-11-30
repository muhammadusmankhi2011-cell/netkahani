import { Hero } from "@/components/browse/hero/Hero";
import { NightGround } from "@/components/browse/NightGround";
import { PicksSection } from "@/components/browse/picks/PicksSection";
import { Row } from "@/components/browse/Row";
import { FEATURED_TITLE, MOCK_ROWS, TONIGHTS_PICKS } from "@/data/mock-titles";

// The scroll journey: the dusk hero, then a garland at the doorway, then the
// night ground: Tonight's picks on its stage, then the plain browse rows.
export default function HomePage() {
  return (
    <>
      <Hero featured={FEATURED_TITLE} />
      <NightGround>
        <PicksSection titles={TONIGHTS_PICKS} />
        <div className="flex flex-col gap-6 pb-16 md:gap-8">
          {MOCK_ROWS.map((row) => (
            <Row key={row.id} id={row.id} heading={row.heading} titles={row.titles} />
          ))}
        </div>
      </NightGround>
    </>
  );
}

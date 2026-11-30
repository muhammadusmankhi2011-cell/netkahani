import { Hero } from "@/components/browse/hero/Hero";
import { NightGround } from "@/components/browse/NightGround";
import { Row } from "@/components/browse/Row";
import { FEATURED_TITLE, MOCK_ROWS } from "@/data/mock-titles";

// The scroll journey: the dusk hero, then a garland at the doorway, then the
// night ground where the browsing happens.
export default function HomePage() {
  return (
    <>
      <Hero featured={FEATURED_TITLE} />
      <NightGround>
        <div className="flex flex-col gap-6 pt-10 pb-16 md:gap-8 md:pt-14">
          {MOCK_ROWS.map((row) => (
            <Row key={row.id} id={row.id} heading={row.heading} titles={row.titles} />
          ))}
        </div>
      </NightGround>
    </>
  );
}

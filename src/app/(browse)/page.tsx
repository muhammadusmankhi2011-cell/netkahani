import { Hero } from "@/components/browse/hero/Hero";
import { Row } from "@/components/browse/Row";
import { FEATURED_TITLE, MOCK_ROWS } from "@/data/mock-titles";

export default function HomePage() {
  return (
    <>
      <Hero featured={FEATURED_TITLE} />
      {/* On desktop the rows rise into the hero's bottom fade, so the first
          row peeks above the fold and the scene hands over to the browse area. */}
      <div className="relative z-10 flex flex-col gap-6 pb-16 md:gap-8 lg:-mt-32">
        {MOCK_ROWS.map((row) => (
          <Row key={row.id} id={row.id} heading={row.heading} titles={row.titles} />
        ))}
      </div>
    </>
  );
}

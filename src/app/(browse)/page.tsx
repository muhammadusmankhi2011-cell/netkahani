import { Hero } from "@/components/browse/hero/Hero";
import { Row } from "@/components/browse/Row";
import { FEATURED_TITLE, MOCK_ROWS } from "@/data/mock-titles";

export default function HomePage() {
  return (
    <>
      <Hero featured={FEATURED_TITLE} />
      <div className="relative z-10 flex flex-col gap-6 pb-16 md:gap-8">
        {MOCK_ROWS.map((row) => (
          <Row key={row.id} id={row.id} heading={row.heading} titles={row.titles} />
        ))}
      </div>
    </>
  );
}

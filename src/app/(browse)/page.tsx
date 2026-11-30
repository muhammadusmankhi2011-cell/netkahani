import type { ReactNode } from "react";
import { Hero } from "@/components/browse/hero/Hero";
import { AboutSection } from "@/components/browse/home/AboutSection";
import { ComingSoonRow } from "@/components/browse/home/ComingSoonRow";
import { GenreChips } from "@/components/browse/home/GenreChips";
import { SceneBand } from "@/components/browse/home/SceneBand";
import { Spotlight } from "@/components/browse/home/Spotlight";
import { TopTenRow } from "@/components/browse/home/TopTenRow";
import { NightGround } from "@/components/browse/NightGround";
import { PicksSection } from "@/components/browse/picks/PicksSection";
import { Row } from "@/components/browse/Row";
import type { SceneId } from "@/lib/genres";
import { getHomeJourney } from "@/lib/home-data";

/**
 * The home page as a journey: the dusk hero, the garland at the doorway,
 * Tonight's picks, then chapters. Each chapter opens with an illustrated
 * scene (truck on the highway, chai dhaba, old cinema, mountains, rooftops,
 * rain and neon) and holds that mood's real titles. Different row types
 * sit between chapters (Top 10, a spotlight, coming soon) so no two
 * neighbouring sections share the same shape. About closes the journey.
 */
export default async function HomePage() {
  const home = await getHomeJourney();
  const { shelves } = home;

  return (
    <>
      <Hero featured={home.featured} trailer={home.featuredTrailer} />
      <NightGround>
        <PicksSection titles={home.picks} />
        <Stack>
          <GenreChips />
          <TopTenRow titles={home.trending} />
          {home.because && (
            <Row
              id="because"
              heading={`Because you liked ${home.because.seed.title}`}
              description="More like it, from what people who watched it went on to watch."
              titles={home.because.titles}
            />
          )}
        </Stack>

        <Chapter scene="truck-highway" id="action" show={shelves.action.length > 0} title="Action on the highway" description="Chases, clashes and engines running hot." href="/genres/action" link="All action">
          <Row id="action-row" heading="Action" titles={shelves.action} />
        </Chapter>

        <Stack>
          {home.spotlight && <Spotlight title={home.spotlight.title} trailer={home.spotlight.trailer} />}
          <ComingSoonRow titles={home.upcoming} />
        </Stack>

        <Chapter scene="chai-dhaba" id="drama" show={shelves.drama.length > 0} title="Drama over chai" description="Stories that keep you talking long after the tea goes cold." href="/genres/drama" link="All drama">
          <Row id="drama-row" heading="Drama" titles={shelves.drama} />
        </Chapter>

        <Chapter scene="cinema-hall" id="classics" show={home.classics.length > 0} title="Classics at the old cinema" description="The best-rated films from before 2000, the ones people still talk about." href="/genres/history" link="Browse history">
          <Row id="classics-row" heading="Top-rated classics" titles={home.classics} badge="rating" />
        </Chapter>

        <Chapter scene="mountains-dawn" id="adventure" show={shelves.adventure.length > 0} title="Adventure at dawn" description="Long roads, high passes and stories that keep climbing." href="/genres/adventure" link="All adventure">
          <Row id="adventure-row" heading="Adventure" titles={shelves.adventure} />
        </Chapter>

        <Chapter scene="rooftop-kites" id="family" show={shelves.family.length + shelves.animation.length > 0} title="Kites on the rooftops" description="Family films and animation for the whole house." href="/genres/family" link="All family">
          <Row id="family-row" heading="Family" titles={shelves.family} />
          <Row id="animation-row" heading="Animation" titles={shelves.animation} />
        </Chapter>

        <Chapter scene="rain-neon" id="after-dark" show={shelves.thriller.length + shelves.horror.length > 0} title="After dark" description="Thrillers and horror for a properly restless night." href="/genres/thriller" link="All thrillers">
          <Row id="thriller-row" heading="Thriller" titles={shelves.thriller} />
          <Row id="horror-row" heading="Horror" titles={shelves.horror} />
        </Chapter>

        <AboutSection />
      </NightGround>
    </>
  );
}

function Stack({ children }: { children: ReactNode }) {
  return <div className="mt-6 flex flex-col gap-10 md:mt-10 md:gap-14">{children}</div>;
}

type ChapterProps = { scene: SceneId; id: string; title: string; description: string; href: string; link: string; show: boolean; children: ReactNode };

/** A scene band and the rows under it. Left out when TMDB returned no titles for it. */
function Chapter({ scene, id, title, description, href, link, show, children }: ChapterProps) {
  if (!show) return null;
  return (
    <>
      <SceneBand id={id} scene={scene} title={title} description={description} href={href} linkLabel={link} />
      <div className="mt-2 flex flex-col gap-8 md:gap-10">{children}</div>
    </>
  );
}

import type { ReactNode } from "react";
import { EndCredits } from "@/components/browse/story/EndCredits";
import { ChapterRail, type RailItem } from "@/components/browse/ChapterRail";
import { Booth } from "@/components/browse/story/Booth";
import { Hero } from "@/components/browse/hero/Hero";
import { TourStill } from "@/components/browse/story/TourStill";
import { ChapterScene } from "@/components/browse/home/ChapterScene";
import { ClosingChapter } from "@/components/browse/home/ClosingChapter";
import { ComingSoonTimeline } from "@/components/browse/home/ComingSoonTimeline";
import { DoubleBill } from "@/components/browse/home/DoubleBill";
import { Intermission } from "@/components/browse/home/Intermission";
import { toPlayItem } from "@/components/browse/player/types";
import { AutopilotProvider } from "@/components/browse/tour/Autopilot";
import { MosaicGrid } from "@/components/browse/home/MosaicGrid";
import { PosterWall } from "@/components/browse/home/PosterWall";
import { Spotlight } from "@/components/browse/home/Spotlight";
import { TabbedShelf } from "@/components/browse/home/TabbedShelf";
import { TopTenRow } from "@/components/browse/home/TopTenRow";
import { NightGround } from "@/components/browse/NightGround";
import { PicksSection } from "@/components/browse/picks/PicksSection";
import { Row, RowList } from "@/components/browse/Row";
import { getHomeJourney } from "@/lib/home-data";

/** The side rail's chapters, in page order (a chapter whose titles did not load drops out by itself). */
const HOME_CHAPTERS: RailItem[] = [
  { id: "street", label: "The street" },
  { id: "lobby", label: "Tonight’s picks" },
  { id: "booth", label: "Coming soon" },
  { id: "action", label: "Action" },
  { id: "drama", label: "Drama" },
  { id: "adventure", label: "Adventure" },
  { id: "family", label: "Family" },
  { id: "after-dark", label: "Thriller" },
  { id: "intermission", label: "Intermission" },
  { id: "credits", label: "Credits" },
];

/**
 * The home page as a journey in chapters. The dusk hero plays out as you
 * scroll and hands over to night; Tonight's picks stand on a stage; what
 * opens soon runs along a timeline; then six chapters, each opening with
 * its own illustrated scene and signature motion, and each holding its
 * genre's real titles in a different layout (a Top 10, a full-bleed
 * spotlight, a lobby poster wall, a mosaic, tabbed shelves, a double bill).
 * The night closes over the rooftops at the end. A chapter whose titles
 * didn't load is left out.
 */
export default async function HomePage() {
  const home = await getHomeJourney();
  const { shelves } = home;
  const dramaRest = shelves.drama.filter((title) => title.id !== home.spotlight?.title.id);
  // "Surprise me" draws from what is trending today.
  const surprise = home.trending.map((title) => toPlayItem(title));

  return (
    <AutopilotProvider>
      <ChapterRail items={HOME_CHAPTERS} label="Chapters of the evening" />
      <Hero featured={home.featured} trailer={home.featuredTrailer} picks={home.picks} total={home.total} />
      <TourStill featured={home.featured} trailer={home.featuredTrailer} total={home.total} />
      <NightGround>
        <PicksSection titles={home.picks} />

        {home.upcoming[0] && <Booth next={home.upcoming.find((t) => t.releaseDate) ?? home.upcoming[0]} />}
        <Breath>
          <ComingSoonTimeline
            id="coming-soon"
            heading="Opening soon"
            description="Films reaching cinemas in the next few months, by opening date."
            titles={home.upcoming}
            link={{ href: "/new-and-popular?tab=upcoming", label: "All upcoming" }}
          />
        </Breath>

        <Chapter show={shelves.action.length > 0}>
          <ChapterScene id="action" scene="truck-highway" room={{ mode: "billboards", genre: "Action", titles: shelves.action }} title="Action on the highway" description="Chases, clashes and engines running hot. The ten action films everyone is watching." href="/genres/action" linkLabel="All action films" />
          <TopTenRow id="action-top" heading="Top 10 in action" description="Ranked by popularity on TMDB this week." titles={shelves.action} level="h3" />
        </Chapter>

        <Chapter show={shelves.drama.length > 0}>
          <ChapterScene id="drama" scene="chai-dhaba" room={{ mode: "lamps", genre: "Drama", titles: shelves.drama }} title="Drama over chai" description="Stories that keep you talking long after the tea goes cold." href="/genres/drama" linkLabel="All drama" />
          {home.spotlight && <Spotlight id="drama-spotlight" title={home.spotlight.title} trailer={home.spotlight.trailer} />}
          <Row id="drama-row" heading="More drama" titles={dramaRest} level="h3" />
        </Chapter>

        <Chapter show={home.classics.length > 0}>
          <ChapterScene id="classics" scene="cinema-hall" pin title="Classics at the old cinema" description="The best-rated films from before 2000, still on the posters in the lobby." href="/genres/history" linkLabel="Browse history" />
          <PosterWall id="classics-wall" heading="Now showing, since forever" description="Rated highest by TMDB viewers, released before 2000." titles={home.classics} level="h3" />
        </Chapter>

        <Chapter show={shelves.adventure.length > 0}>
          <ChapterScene id="adventure" scene="mountains-dawn" room={{ mode: "dawn", genre: "Adventure", titles: shelves.adventure }} title="Adventure at dawn" description="Long roads, high passes and stories that keep climbing." href="/genres/adventure" linkLabel="All adventure" />
          <MosaicGrid id="adventure-mosaic" heading="Five journeys worth the climb" titles={shelves.adventure} link={{ href: "/genres/adventure", label: "See all" }} level="h3" />
        </Chapter>

        <Chapter show={shelves.family.length + shelves.animation.length > 0}>
          <ChapterScene id="family" scene="rooftop-kites" room={{ mode: "kites", genre: "Family", titles: shelves.family.length ? shelves.family : shelves.animation }} title="Kites on the rooftops" description="Family films and animation for the whole house." href="/genres/family" linkLabel="All family films" />
          <TabbedShelf
            id="family-shelf"
            heading="For the whole house"
            panels={[
              { value: "family", label: "Family", content: <RowList label="Family" titles={shelves.family} /> },
              { value: "animation", label: "Animation", content: <RowList label="Animation" titles={shelves.animation} /> },
            ].filter((_, i) => (i === 0 ? shelves.family.length : shelves.animation.length) > 0)}
          />
        </Chapter>

        <Chapter show={shelves.thriller.length + shelves.horror.length > 0}>
          <ChapterScene id="after-dark" scene="rain-neon" room={{ mode: "flicker", genre: "Thriller", titles: [...shelves.thriller, ...shelves.horror] }} title="After dark" description="Thrillers and horror for a properly restless night. Tonight’s double bill." href="/genres/thriller" linkLabel="All thrillers" />
          <DoubleBill
            id="double-bill"
            bills={[
              { id: "thriller-bill", heading: "Thriller", href: "/genres/thriller", titles: shelves.thriller },
              { id: "horror-bill", heading: "Horror", href: "/genres/horror", titles: shelves.horror },
            ]}
          />
        </Chapter>

        <ClosingChapter>
          {home.because && (
            <Row
              id="because"
              heading={`Because you liked ${home.because.seed.title}`}
              description="More like it, from what people who watched it went on to watch."
              titles={home.because.titles}
            />
          )}
        </ClosingChapter>
        <Intermission surprise={surprise.length ? surprise : home.picks.map((title) => toPlayItem(title))} />
        <EndCredits />
      </NightGround>
    </AutopilotProvider>
  );
}

/** Quiet space around a section that has no scene: generous air above and below. */
function Breath({ children }: { children: ReactNode }) {
  return <div className="py-(--space-block)">{children}</div>;
}

/** A chapter: its scene, then its shelves, with room to breathe before the next one. Left out when empty. */
function Chapter({ show, children }: { show: boolean; children: ReactNode }) {
  if (!show) return null;
  return <div className="mt-(--space-section) flex flex-col gap-(--space-block)">{children}</div>;
}

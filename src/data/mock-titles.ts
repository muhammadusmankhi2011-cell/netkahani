import type { MediaType, Title } from "@/types/title";

/**
 * Placeholder titles for the Milestone 1 static UI. All invented: names,
 * years and blurbs are not real films, and there are no posters (the UI draws
 * a placeholder). Replaced by live TMDB data in Milestone 2.
 */
type Seed = [title: string, mediaType: MediaType, year: number, genres: string[], vote: number, overview: string];

const SEEDS: Seed[] = [
  ["Chai at Midnight", "movie", 2025, ["Drama", "Romance"], 7.8, "Two strangers share one table at a roadside dhaba and one very long night of stories."],
  ["The Last Tonga", "movie", 2024, ["Drama"], 7.4, "An old horse-cart driver makes his final rounds through a city that has stopped waiting for him."],
  ["Monsoon Letters", "tv", 2023, ["Romance"], 7.1, "Letters lost in a flooded post office find their way home, decades late."],
  ["Qissa Bazaar", "tv", 2025, ["Thriller"], 8.1, "A storyteller's tales start coming true, one market lane at a time."],
  ["Rickshaw Rani", "movie", 2024, ["Comedy"], 6.9, "The city's only woman rickshaw driver takes on its loudest union."],
  ["Kite Season", "movie", 2022, ["Family"], 7.2, "Three cousins, one rooftop and the kite contest that decides the summer."],
  ["Saffron Skies", "movie", 2025, ["Adventure"], 6.8, "A balloonist tries to cross the northern peaks before the first snow."],
  ["The Truck Painter", "movie", 2023, ["Drama"], 7.9, "A truck-art master takes on one last canvas: his own retirement."],
  ["Biryani Wars", "tv", 2024, ["Comedy"], 7.0, "Two rival kitchens on the same street, and one wedding to cater."],
  ["Ghost of Old Lane", "movie", 2025, ["Horror"], 6.5, "A haveli renovation wakes something that liked the house as it was."],
  ["Midnight Mehfil", "tv", 2024, ["Music"], 7.6, "A late-night music circle where every song comes with a secret."],
  ["Dhaba Number Nine", "tv", 2023, ["Comedy"], 7.3, "Truckers, cooks and one lost tourist at the busiest stop on the highway."],
  ["The Shalimar Heist", "movie", 2025, ["Thriller"], 7.7, "A crew of restorers plans to borrow a painting from a palace garden."],
  ["Paper Boats", "movie", 2021, ["Family"], 7.5, "A boy races paper boats down the gutters to reach his father's ship."],
  ["Sufi Road", "tv", 2024, ["Documentary"], 8.3, "A journey along the shrines of the subcontinent, told through their music."],
  ["Cricket in the Rain", "movie", 2022, ["Sports"], 6.7, "A street team gets one shot at a real stadium, on the wettest day of the year."],
  ["Lanterns of the Old City", "movie", 2025, ["Romance"], 7.0, "A lantern maker and a night-shift nurse keep missing each other by minutes."],
  ["Silent Minaret", "tv", 2023, ["Mystery"], 7.8, "The call to prayer stops one dawn, and a whole town wants to know why."],
  ["The Swing", "movie", 2024, ["Drama"], 7.1, "Three generations of sisters and the courtyard swing they all grew up on."],
  ["Blue Sky Station", "tv", 2025, ["Sci-Fi"], 6.9, "A small-town radio station starts receiving tomorrow's news."],
  ["Shehnai at Dawn", "movie", 2022, ["Music"], 7.4, "A wedding band's last musician refuses to play a recorded track."],
  ["The Picture Palace", "movie", 2024, ["Drama"], 8.0, "The final week of a single-screen cinema, told by its projectionist."],
  ["Mango Summer", "movie", 2023, ["Family"], 7.2, "A city kid spends one hot summer guarding his grandfather's orchard."],
  ["Desert Caravan", "tv", 2025, ["Adventure"], 7.0, "A camel caravan crosses the Thar with cargo nobody will name."],
];

export const MOCK_TITLES: Title[] = SEEDS.map(([title, mediaType, year, genres, voteAverage, overview], i) => ({
  id: 9001 + i,
  mediaType,
  title,
  overview,
  year,
  genres,
  posterPath: null,
  backdropPath: null,
  voteAverage,
}));

const pick = (...ids: number[]): Title[] =>
  ids.map((id) => MOCK_TITLES.find((t) => t.id === id)).filter((t): t is Title => t !== undefined);

/** The title the hero features (its Play trailer button). */
export const FEATURED_TITLE: Title = MOCK_TITLES[0];

/** The five titles in the "Tonight's picks" carousel, in display order. */
export const TONIGHTS_PICKS: Title[] = pick(9022, 9004, 9015, 9008, 9001);

export type MockRow = { id: string; heading: string; titles: Title[] };

export const MOCK_ROWS: MockRow[] = [
  { id: "trending", heading: "Trending now", titles: pick(9004, 9013, 9001, 9022, 9008, 9015, 9011, 9018, 9002, 9009) },
  { id: "new-and-popular", heading: "New & Popular", titles: pick(9007, 9010, 9017, 9020, 9024, 9013, 9004, 9001) },
  { id: "top-rated", heading: "Top rated", titles: pick(9015, 9004, 9022, 9008, 9018, 9011, 9013, 9014, 9001, 9021) },
  { id: "family", heading: "Family evenings", titles: pick(9006, 9014, 9023, 9016, 9019, 9003, 9005, 9012) },
  { id: "comedy", heading: "Comedy for chai time", titles: pick(9005, 9009, 9012, 9016, 9006, 9023, 9019) },
];

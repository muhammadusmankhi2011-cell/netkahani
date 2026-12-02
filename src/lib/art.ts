import type { SceneId } from "@/lib/genres";

/**
 * The moods of the scene headers. A mood is a colour treatment (a gradient
 * map the real movie backdrop is passed through, so every film looks painted
 * in our dusk palette), a place to look in the picture, and where the page
 * title stands. Genres pick a mood through their scene (SCENE_MOOD); the
 * pool of backdrops for a mood comes from the TMDB genres listed here.
 *
 * `stops` are [position 0..1, colour] along the map: shadows to highlights.
 * `fallback` is the plain gradient shown when no picture can load.
 */
export type MoodId = "ember" | "dawn" | "chai" | "kite" | "neon" | "film" | "dusk";

export type Mood = {
  stops: Array<[number, string]>;
  /** TMDB genre ids whose popular films supply this mood's backdrops (none = what is popular overall). */
  genres: number[];
  fallback: string;
  /** CSS object-position: where in the photo to look. */
  focus: string;
  /** Where the page title stands in the header. */
  align: "left" | "center" | "right";
};

export const MOODS: Record<MoodId, Mood> = {
  // Action: hot. Black to maroon to orange to pale gold, the picture low and wide.
  ember: { stops: [[0, "#0b0610"], [0.28, "#3a0f1c"], [0.55, "#b3361f"], [0.8, "#f08a3c"], [1, "#ffe2a8"]], genres: [28], fallback: "linear-gradient(180deg,#2a0e1c,#8a2a1c 60%,#f08a3c)", focus: "50% 35%", align: "left" },
  // Adventure and fantasy: cold shadows into a gold sunrise.
  dawn: { stops: [[0, "#0b1230"], [0.3, "#243a6b"], [0.55, "#7a5a9a"], [0.8, "#f0a58a"], [1, "#ffe9c2"]], genres: [12, 14], fallback: "linear-gradient(180deg,#0b1230,#3a3a7a 55%,#f0a58a)", focus: "50% 30%", align: "left" },
  // Drama, romance, music: low amber lamplight.
  chai: { stops: [[0, "#120a0c"], [0.3, "#3b1a14"], [0.6, "#8a4a22"], [0.85, "#e0a050"], [1, "#fff0c8"]], genres: [18, 10749], fallback: "linear-gradient(180deg,#160c10,#4a2216 65%,#c8883a)", focus: "50% 40%", align: "left" },
  // Family, animation, comedy: high and bright, violet into pink into cream.
  kite: { stops: [[0, "#1a1040"], [0.3, "#5a2a7a"], [0.6, "#c8508a"], [0.85, "#ffa88a"], [1, "#fff3dc"]], genres: [10751, 16], fallback: "linear-gradient(180deg,#2a1a5a,#a8458a 60%,#ffa88a)", focus: "50% 25%", align: "right" },
  // Thriller, horror, crime, mystery, sci-fi: black, indigo, magenta, a cold cyan edge.
  neon: { stops: [[0, "#05040e"], [0.3, "#1a1040"], [0.55, "#7a1a6a"], [0.85, "#2ab8c8"], [1, "#d8fbff"]], genres: [53, 27], fallback: "linear-gradient(180deg,#05040e,#2a1050 60%,#7a1a6a)", focus: "50% 45%", align: "left" },
  // History, documentary, war, westerns: old film stock, sepia and cream.
  film: { stops: [[0, "#0d0a0a"], [0.3, "#2a1214"], [0.6, "#7a3a2e"], [0.85, "#d8b080"], [1, "#f8ecd0"]], genres: [36, 10752], fallback: "linear-gradient(180deg,#140c0c,#5a2a22 65%,#c89870)", focus: "50% 40%", align: "center" },
  // Everything else: the brand dusk, midnight into violet, rose and gold.
  dusk: { stops: [[0, "#0b1020"], [0.35, "#4a2468"], [0.65, "#b43f6d"], [1, "#f7bf7a"]], genres: [], fallback: "linear-gradient(180deg,#171338,#4a2468 50%,#b43f6d 80%,#f7bf7a)", focus: "50% 30%", align: "left" },
};

export const SCENE_MOOD: Record<SceneId | "dusk", MoodId> = {
  "truck-highway": "ember",
  "mountains-dawn": "dawn",
  "chai-dhaba": "chai",
  "rooftop-kites": "kite",
  "rain-neon": "neon",
  "cinema-hall": "film",
  dusk: "dusk",
};

/** The URL of a graded backdrop: /art/v1/<mood>/<width>/<tmdb file>. Served by app/art (see lib/grade.ts). The v1 is the version of the colour maps: the pictures are cached for a year, so a change to lib/art.ts or lib/grade.ts needs a new version here and a renamed folder in app/art. */
export function artUrl(mood: MoodId, path: string, width: 640 | 1280 = 1280): string {
  return `/art/v1/${mood}/${width}${path}`;
}

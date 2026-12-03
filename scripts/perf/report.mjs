// @ts-nocheck
// Turns measurements into tables.
//   node scripts/perf/report.mjs before.json > perf-before.md
//   node scripts/perf/report.mjs before.json after.json > perf-after.md     (before and after side by side)
import { readFileSync } from "node:fs";

const files = process.argv.slice(2).map((file) => JSON.parse(readFileSync(file, "utf8")));
const [first, second] = files;
const last = second ?? first;
const pair = (a, b) => (second ? `${a ?? "-"} → ${b ?? "-"}` : `${a ?? "-"}`);
const table = (head, rows) => [`| ${head.join(" | ")} |`, `|${head.map(() => "---").join("|")}|`, ...rows.map((r) => `| ${r.join(" | ")} |`)].join("\n");
const out = [];
const say = (text) => out.push(text, "");

say(`# Scroll performance: ${second ? "before and after" : "before"}`);
say(`Headless Chromium on the owner's MacBookPro16,1 (drawing on its Intel UHD 630), production build, 2x pixels, no window. ${last.runs} runs per row; each cell is the median run, "worst" is the worst run. Frame times are in milliseconds (16.7 = 60 a second).${second ? " Read cells as before → after." : ""} Made by \`scripts/perf/measure.mjs\` and \`report.mjs\`.`);

for (const part of ["story", "rest"]) {
  say(`## ${part === "story" ? "The pinned story (street to lobby)" : "Everything after the story"}: whole pass`);
  const head = ["window", "CPU", "median frame", "p95 frame", "p95 worst run", "worst frame", "long tasks", "style recalcs", "style ms", "main thread ms"];
  say(table(head, last.timing.map((row) => {
    // Rows are matched by window size and processor speed, never by their place in the list.
    const same = (data) => data?.timing.find((t) => t.viewport === row.viewport && t.cpu === row.cpu)?.summary[part];
    const a = same(first);
    const b = same(second);
    const cell = (key, which = "median") => pair(a?.[key][which], b?.[key][which]);
    return [row.viewport, `${row.cpu}x`, cell("median"), cell("p95"), cell("p95", "worst"), cell("worst"), cell("longTasks"), cell("styleRecalcs"), cell("styleMs"), cell("mainMs")];
  })));
}

for (const viewport of last.trace.map((t) => t.viewport)) {
  for (const part of ["story", "rest"]) {
    say(`## By scroll position: ${part === "story" ? "story" : "after the story"}, ${viewport}`);
    const head = ["scroll", "p95 frame 1x", "p95 frame 4x", "graphics ms/frame", "raster ms/frame", "compositor ms/frame", "main ms/frame", "layers", "picture memory MB"];
    const rows = [];
    for (let percent = 0; percent < 100; percent += 5) {
      const values = (data) => {
        if (!data) return [];
        const timing = data.timing.filter((t) => t.viewport === viewport);
        const trace = data.trace.find((t) => t.viewport === viewport)?.buckets[`${part}:${percent}`] ?? {};
        const layers = data.layers.find((l) => l.viewport === viewport)?.rows.find((r) => r.part === part && r.percent === (part === "rest" && percent === 0 ? 5 : percent)) ?? {};
        return [timing[0]?.buckets[part][percent]?.p95, timing[1]?.buckets[part][percent]?.p95, trace.gpu, trace.raster, trace.composite, trace.main, layers.layers, layers.estMB];
      };
      const a = values(first);
      const b = values(second);
      rows.push([`${percent}%`, ...a.map((v, k) => pair(v, b[k]))]);
    }
    say(table(head, rows));
  }
}
const tallest = Math.max(...last.layers.flatMap((l) => l.rows.map((r) => r.tallest)));
say(`Tallest layer seen: ${tallest} px.`);
process.stdout.write(out.join("\n"));

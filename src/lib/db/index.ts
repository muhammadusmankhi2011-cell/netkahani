import "server-only";

import { join, resolve } from "node:path";
import { openStore, type Store } from "./store";

// One open database per server process, kept on globalThis so hot reload in development does not open
// a new one on every edit. It opens on first use, never at import, so `next build` does not create it.
const shared = globalThis as typeof globalThis & { netkahaniStore?: Store };

/** Where the data lives: ".data" in the project folder, or NETKAHANI_DATA_DIR (the tests use a temp folder). */
export function getStore(): Store {
  shared.netkahaniStore ??= openStore(join(resolve(/* turbopackIgnore: true */ process.env.NETKAHANI_DATA_DIR || ".data"), "netkahani.db"));
  return shared.netkahaniStore;
}

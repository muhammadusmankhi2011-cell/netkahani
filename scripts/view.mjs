// The smooth way to look at the site, in one command:
//
//   npm run view        stop old servers, rebuild from scratch, start on http://localhost:3000
//   npm run view:fast   the same, but skip the rebuild when no code has changed
//
// It never opens a browser window. Ctrl+C stops the server.
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const next = join(root, "node_modules/next/dist/bin/next");
const fast = process.argv.includes("--fast");
const PORT = 3000;
const stamp = join(root, ".next/nk-view-hash");
// Your server always uses the normal .next folder, never a test server's folder.
const env = { ...process.env };
delete env.NK_DIST_DIR;

const say = (text) => console.log(`\n  ${text}`);

/** The process ids listening on a port (lsof prints nothing and fails when there are none). */
function listeners(port) {
  try {
    return execFileSync("lsof", ["-nP", "-t", `-iTCP:${port}`, "-sTCP:LISTEN"], { encoding: "utf8" })
      .split("\n").filter(Boolean).map(Number);
  } catch {
    return [];
  }
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function freePort(port) {
  const ids = listeners(port);
  if (ids.length === 0) return;
  say(`Something is already running on port ${port}. Stopping it first.`);
  for (const id of ids) try { process.kill(id, "SIGTERM"); } catch {}
  for (let i = 0; i < 20 && listeners(port).length; i++) await sleep(200);
  for (const id of listeners(port)) try { process.kill(id, "SIGKILL"); } catch {}
  await sleep(200);
  if (listeners(port).length) {
    say(`Port ${port} is still busy. Restart your Mac, or close the app that uses it, then try again.`);
    process.exit(1);
  }
}

/** One fingerprint of everything the build reads. Same fingerprint, same build. */
function codeHash() {
  const hash = createHash("sha256");
  const add = (path) => {
    if (!existsSync(path)) return;
    if (statSync(path).isDirectory()) {
      for (const name of readdirSync(path).sort()) if (name !== ".DS_Store") add(join(path, name));
      return;
    }
    hash.update(path.slice(root.length));
    hash.update(readFileSync(path));
  };
  // .env.local is only fingerprinted, never printed.
  for (const name of ["src", "public", "next.config.ts", "package.json", "package-lock.json", "tsconfig.json", "postcss.config.mjs", "components.json", ".env.local"]) {
    add(join(root, name));
  }
  return hash.digest("hex");
}

function build(hash) {
  say("Building the site. This usually takes about a minute...");
  rmSync(join(root, ".next"), { recursive: true, force: true });
  try {
    execFileSync(process.execPath, [next, "build"], { cwd: root, env, stdio: "pipe", maxBuffer: 64 * 1024 * 1024 });
  } catch (error) {
    console.log(`${error.stdout ?? ""}\n${error.stderr ?? ""}`.trim());
    say("The build failed, so nothing was started. The message above says which file has the problem.");
    say("Copy that message to your coding agent and ask it to fix the build.");
    process.exit(1);
  }
  writeFileSync(stamp, hash);
}

await freePort(PORT);
await freePort(PORT + 1);

const hash = codeHash();
const upToDate = existsSync(join(root, ".next/BUILD_ID")) && existsSync(stamp) && readFileSync(stamp, "utf8") === hash;
if (fast && upToDate) say("Nothing changed since the last build, so I'm skipping the rebuild.");
else build(hash);

const server = spawn(process.execPath, [next, "start", "-p", String(PORT)], { cwd: root, env, stdio: ["ignore", "pipe", "pipe"] });
let log = "";
const keep = (chunk) => (log = (log + chunk).slice(-4000));
server.stdout.on("data", keep);
server.stderr.on("data", (chunk) => {
  keep(chunk);
  process.stderr.write(chunk);
});
// Ctrl+C (or another `npm run view` taking over) is a normal stop, not an error.
let stopping = false;
server.on("exit", (code, signal) => {
  const failed = !stopping && !signal && code !== 0 && code !== 130 && code !== 143;
  if (failed) console.log(log);
  say(failed ? "The server stopped because of an error (shown above)." : "The server has stopped.");
  process.exit(failed ? (code ?? 1) : 0);
});
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
  process.on(signal, () => {
    stopping = true;
    server.kill("SIGTERM");
  });
}

for (let i = 0; i < 150; i++) {
  try {
    if ((await fetch(`http://localhost:${PORT}/icon.svg`)).ok) {
      say(`NetKahani is running:  http://localhost:${PORT}`);
      say("Keep this window open while you look at the site. To stop it, press Ctrl+C.");
      break;
    }
  } catch {}
  await sleep(200);
  if (i === 149) say("The server started but is not answering yet. Wait a little, or press Ctrl+C and try again.");
}

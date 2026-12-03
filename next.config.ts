import type { NextConfig } from "next";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

// Which version of the site this is. A device's remembered quality tier only counts for the version
// that rated it (src/lib/quality.ts).
function siteVersion() {
  try {
    return execFileSync("git", ["rev-parse", "--short", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return process.env.npm_package_version ?? "0";
  }
}

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_QUALITY_VERSION: siteVersion(),
    // The sharpest frames are optional and not in git (npm run frames with FRAME_SIZES=3600).
    NEXT_PUBLIC_ULTRA_FRAMES: existsSync("public/frames/3600/109.jpg") ? "3600" : "",
  },
  // The end-to-end tests run their own server beside yours, with its own build folder.
  // Normal development and builds use ".next".
  distDir: process.env.NK_DIST_DIR ?? ".next",
  // Next adds its type folders to tsconfig; test servers write into their own copy instead.
  typescript: { tsconfigPath: process.env.NK_DIST_DIR ? "tsconfig.e2e.json" : "tsconfig.json" },
  cacheComponents: true,
  partialPrefetching: true,
  // Playwright uses 127.0.0.1 while the dev server may resolve localhost;
  // allow it so Next's HMR socket stays same-origin during headless checks.
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    // Fewer candidate widths than the defaults (8 + 8): each <img> lists
    // every width in its srcset, and the home page has over a hundred.
    deviceSizes: [640, 828, 1080, 1440, 1920],
    imageSizes: [128, 256, 384],
    remotePatterns: [
      { protocol: "https", hostname: "image.tmdb.org", pathname: "/t/p/**" },
      // YouTube's still frames for the title page's trailer thumbnails.
      { protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" },
    ],
  },
  // Addresses earlier versions used.
  async redirects() {
    return [
      { source: "/signin", destination: "/sign-in", permanent: true },
      { source: "/reset-password", destination: "/forgot-password", permanent: false },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

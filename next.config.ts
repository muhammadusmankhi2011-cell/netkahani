import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the end-to-end tests run two servers at once (one without Supabase keys, one with fake keys),
  // each with its own build folder. Normal development and builds use ".next".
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
  // The first backend used /signin; the real pages are /sign-in and /sign-up.
  async redirects() {
    return [{ source: "/signin", destination: "/sign-in", permanent: true }];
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

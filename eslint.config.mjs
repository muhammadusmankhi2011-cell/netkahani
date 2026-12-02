import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    ".next-e2e*/**",
    ".next-perf/**",
    ".next-frames/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Agent skills are third-party instruction packs (some ship minified scripts).
    // They are not app code, so linting them only buries our real warnings.
    ".agents/**",
    ".claude/**",
    ".playwright-mcp/**",
  ]),
  // Dev scripts (headless Chromium drivers) run page code inside the browser,
  // which the type checker cannot follow, so they opt out of type checking.
  { files: ["scripts/**/*.mjs"], rules: { "@typescript-eslint/ban-ts-comment": "off" } },
]);

export default eslintConfig;

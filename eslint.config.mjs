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
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Agent skills are third-party instruction packs (some ship minified scripts).
    // They are not app code, so linting them only buries our real warnings.
    ".agents/**",
    ".claude/**",
    ".playwright-mcp/**",
  ]),
]);

export default eslintConfig;

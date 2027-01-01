import { defineConfig } from "vite-plus";
import cloudflare from "@cloudflare/oxlint-config/vite-plus";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Vite builds the React/Kumo frontend into ./public, which is served by the
// Worker via static assets. The /api/* and /webhooks paths are intercepted by
// the Worker (see wrangler.jsonc → assets.run_worker_first).
export default defineConfig({
  root: path.resolve(__dirname, "frontend"),
  publicDir: path.resolve(__dirname, "frontend/static"),
  build: {
    outDir: path.resolve(__dirname, "public"),
    emptyOutDir: true,
    sourcemap: true,
  },
  plugins: [react()],
  server: {
    port: 5173,
    // Markdown docs live at <repo-root>/docs/*.md and are imported into the
    // dashboard via ?raw. Vite's dev server otherwise sandboxes file reads
    // to the project root (frontend/), so explicitly allow the parent.
    fs: {
      allow: [path.resolve(__dirname)],
    },
    proxy: {
      "/api": "http://localhost:8787",
      "/webhooks": "http://localhost:8787",
      "/ws": {
        target: "ws://localhost:8787",
        ws: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "frontend/src"),
    },
  },

  run: {
    tasks: {
      // `npm run build` runs this after `prebuild`.
      "build:dashboard": {
        command: "vite build",
        cache: {
          env: ["NODE_ENV", "VITE_*"],
          input: [{ auto: true }, "!public/**"],
          output: ["public/**"],
        },
      },
    },
  },

  // The settings below are for `npm test` and `npm run check`. They do not affect the build.
  test: {
    root: __dirname,
    environment: "node",
    include: ["src/**/*.test.ts", "tests/**/*.test.ts"],
    globals: false,
  },
  check: { fmt: false }, // There is no enforced formatter.
  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: [
      ...cloudflare.ignorePatterns,
      // Generated files.
      "frontend/static/**",
      "public/**",
      "worker-configuration.d.ts",
    ],
    options: { typeAware: true, typeCheck: true },
    rules: {
      // `== null` checks for null and undefined on purpose.
      "eslint/eqeqeq": ["error", "always", { null: "ignore" }],

      // Style only. Changing these would touch most files and make it harder for copies to merge updates.
      "eslint/curly": "off",
      "eslint/no-promise-executor-return": "off",
      "import/consistent-type-specifier-style": "off",
      "quality/no-array-filter-map": "off",
      "quality/no-conditional-empty-object-spread": "off",
      "react/no-unescaped-entities": "off",
      "typescript/array-type": "off",
      "typescript/consistent-type-imports": ["error", { disallowTypeAnnotations: false }],
      "typescript/no-duplicate-type-constituents": "off",
      "typescript/no-unnecessary-type-assertion": "off",
      "unicorn/catch-error-name": "off",
      "unicorn/consistent-function-scoping": "off",
      "unicorn/no-hex-escape": "off",
      "unicorn/numeric-separators-style": "off",
      "unicorn/prefer-at": "off",
      "unicorn/prefer-dom-node-append": "off",
      "unicorn/prefer-import-meta-properties": "off",
      "unicorn/prefer-single-call": "off",
      "unicorn/prefer-string-raw": "off",
      "unicorn/prefer-string-replace-all": "off",
      "unicorn/prefer-string-slice": "off",
      "unicorn/text-encoding-identifier-case": "off",

      // Untyped values from stored JSON, API responses and bindings. They need their own typing work.
      "quality/no-chained-type-assertions": "off",
      "quality/no-unknown-returns": "off",
      "quality/no-unsafe-dictionary-type": "off",
      "typescript/no-unsafe-argument": "off",
      "typescript/no-unsafe-assignment": "off",
      "typescript/no-unsafe-call": "off",
      "typescript/no-unsafe-member-access": "off",
      "typescript/no-unsafe-return": "off",
      "typescript/no-unsafe-type-assertion": "off",
      "typescript/use-unknown-in-catch-callback-variable": "off",

      // Existing patterns. Changing them needs its own review.
      "@nkzw/no-instanceof": "off",
      "react/refs": "off", // The terminal keeps its latest `onLog` callback in a ref.
      "react/set-state-in-effect": "off", // The views load their data in effects.
      "typescript/no-non-null-assertion": "off",
    },
    overrides: [
      {
        // Loaders and click handlers catch their own errors and show a toast.
        files: ["frontend/src/**"],
        rules: {
          "typescript/no-floating-promises": "off",
          "typescript/no-misused-promises": "off",
        },
      },
      // One finding each. Fixing them would conflict with an open pull request.
      { files: ["src/egress/handler.ts"], rules: { "import/no-duplicates": "off" } },
      { files: ["src/isolate/runner.ts"], rules: { "eslint/no-unused-vars": "off" } },
      { files: ["src/tools/cf/email.ts"], rules: { "eslint/no-useless-assignment": "off" } },
      {
        files: ["tests/email-handler.test.ts"],
        rules: { "eslint/no-unsafe-optional-chaining": "off" },
      },
      {
        // The imports are for the commented-out example.
        files: ["src/tools/custom-tools.ts"],
        rules: { "eslint/no-unused-vars": "off" },
      },
    ],
  },
});

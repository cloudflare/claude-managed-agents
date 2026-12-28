import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  // `npm run typecheck` checks types.
  options: { typeAware: true, typeCheck: false },
  ignorePatterns: [
    ...cloudflare.ignorePatterns,
    // Generated files.
    "frontend/static/**",
    "public/**",
    "src/vpc.generated.ts",
    "worker-configuration.d.ts",
  ],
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
});

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      thresholds: {
        statements: 60,
        branches: 55,
        functions: 55,
        lines: 60
      },
      include: [
        "src/**/*.{js,jsx}",
        "functions/**/*.{js,mjs}"
      ],
      exclude: [
        "**/*.test.{js,mjs,jsx}",
        "**/*.spec.{js,mjs,jsx}"
      ]
    }
  }
});

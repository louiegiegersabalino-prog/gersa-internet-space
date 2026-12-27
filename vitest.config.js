import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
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

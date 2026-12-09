import { defineConfig } from "vitest/config";

// Read by Angular's unit-test builder (angular.json, test.options.runnerConfig): the run stops at the
// first failing test.
export default defineConfig({
  test: { bail: 1 },
});

import { defineConfig } from "@playwright/test";

const port = 4322;

// The post-load test times long tasks, so it runs alone: one worker, one page
// at a time, and no retry that could hide a slow page.
export default defineConfig({
  testDir: "tests/post-load",
  workers: 1,
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  timeout: 120_000,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: `http://localhost:${String(port)}` },
  webServer: {
    command: `node scripts/serve-dist.ts ${String(port)}`,
    port,
    reuseExistingServer: !process.env.CI,
  },
});

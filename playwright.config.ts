import { defineConfig, devices } from "@playwright/test"

// PLAYWRIGHT_TARGET picks where the e2e tests run: local (default), or a deployed site via E2E_BASE_URL.
const target = process.env.PLAYWRIGHT_TARGET ?? "local"
const baseURL = target === "local" ? "http://localhost:3000" : process.env.E2E_BASE_URL

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [["list"], ["junit", { outputFile: "test-results/e2e-junit.xml" }]],
  use: { baseURL, trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer:
    target === "local" ? { command: "pnpm dev", url: "http://localhost:3000", reuseExistingServer: true } : undefined,
})

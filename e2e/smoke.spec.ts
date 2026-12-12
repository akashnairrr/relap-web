import { expect, test } from "@playwright/test"

// Needs the API running with SHOW_DEMO=true and the demo race loaded.
test("@smoke the demo race runs a what-if", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Pick a race" })).toBeVisible()
  await page.getByRole("button", { name: "Demo race" }).click()
  await page.getByRole("link", { name: /Demo Grand Prix/ }).click()
  await expect(page.getByRole("heading", { name: "What changed" })).toBeVisible()
  await page.getByRole("button", { name: "Add a stop" }).click()
  await page.getByRole("button", { name: "Run what-if" }).click()
  await expect(page.getByText(/What-if finish/)).toBeVisible()
})

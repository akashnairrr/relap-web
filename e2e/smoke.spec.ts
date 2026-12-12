import { expect, test } from "@playwright/test"

// Needs the API running with at least one race loaded.
test("@smoke a real race runs a what-if", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Change one call. See the race again." })).toBeVisible()
  await page.getByRole("link", { name: "Open the race and try your own" }).click()
  await expect(page.getByRole("heading", { name: "The race" })).toBeVisible()
  await page.getByRole("button", { name: "Add stop" }).click()
  await expect(page.getByText("Your finish")).toBeVisible()
})

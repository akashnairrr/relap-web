import { expect, test } from "@playwright/test"

// Needs the API running with SHOW_DEMO=true and the demo race loaded.
test("@smoke the demo race runs a what-if", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("heading", { name: "Change one call. See the race again." })).toBeVisible()
  await page.getByLabel("Season").selectOption({ label: "Demo race" })
  await page
    .getByRole("link", { name: /Demo Grand Prix/ })
    .first()
    .click()
  await expect(page.getByRole("heading", { name: "The race" })).toBeVisible()
  await page.getByRole("button", { name: "Add stop" }).click()
  await expect(page.getByText("Your finish")).toBeVisible()
})

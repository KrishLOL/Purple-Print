import { test, expect } from "@playwright/test";

test.describe("prerequisite paths", () => {
  test("switching discipline updates the graph and the URL", async ({ page }) => {
    await page.goto("/paths?discipline=mechatronics");
    await expect(page.getByRole("button", { name: /MSE 4499/ })).toBeVisible();

    await page.getByLabel("Choose a discipline").selectOption("software");
    await expect(page).toHaveURL(/discipline=software/);
    await expect(page.getByRole("button", { name: /SE 4450/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /MSE 4499/ })).toHaveCount(0);
  });

  test("hovering a course highlights its prerequisite path and shows the raw prerequisite text", async ({
    page,
  }) => {
    await page.goto("/paths?discipline=mechatronics");
    // MSE 4499 sits in the graph's last column, off the initial viewport
    // of the horizontally-scrolling container -- Playwright's built-in
    // auto-scroll doesn't reliably reach into a nested overflow-x
    // container, so scroll explicitly before interacting.
    const target = page.getByRole("button", { name: /MSE 4499/ });
    await target.scrollIntoViewIfNeeded();
    await target.hover();

    // The raw prerequisite text panel should appear and contain the real
    // source text (a cross-discipline reference to a Mechanical course).
    // (The page's own intro copy also contains the phrase "full
    // prerequisite text", so match on the course code prefix that's
    // unique to the hover panel instead.)
    await expect(page.locator("p", { hasText: "MSE 4499 —" })).toContainText("MME 3380A/B");

    // Its direct external prerequisite should be pulled into the graph
    // and rendered as a dashed (cross-discipline) node.
    const external = page.getByRole("button", { name: /MME 3380A\/B/ });
    await expect(external).toBeVisible();

    // An unrelated node in the same discipline should be dimmed (not on
    // the hovered course's prerequisite path at any depth).
    const unrelated = page.getByRole("button", { name: /MSE 2221A\/B/ });
    // Dimming is a CSS opacity transition, so reading the computed value
    // once can catch it mid-fade; toHaveCSS retries until it settles.
    await expect(unrelated).not.toHaveCSS("opacity", "1");
  });

  test("clicking a course pins its full path and links to its course page", async ({ page }) => {
    await page.goto("/paths?discipline=mechatronics");
    const target = page.getByRole("button", { name: /MSE 4499/ });
    await target.scrollIntoViewIfNeeded();
    await target.click();

    // The pinned panel lists everything the course needs, and the selection
    // is kept in the URL so the view can be shared.
    const panel = page.getByRole("region", { name: /Path for MSE 4499/ });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("button", { name: /MME 3380A\/B/ })).toBeVisible();
    await expect(page).toHaveURL(/course=MSE\+4499/);

    // Focus mode drops courses that aren't on the path.
    await expect(page.getByRole("button", { name: /MSE 2221A\/B/ })).toHaveCount(0);

    await panel.getByRole("link", { name: "Open course page" }).click();
    await expect(page).toHaveURL(/\/course\/MSE%204499/);
  });

  test("a shared link opens with the course already pinned", async ({ page }) => {
    await page.goto("/paths?discipline=software&course=ES+1036A%2FB");
    const panel = page.getByRole("region", { name: /Path for ES 1036A\/B/ });
    await expect(panel.getByText("Leads to")).toBeVisible();
    await expect(page).toHaveURL(/course=ES\+1036A/);
  });
});

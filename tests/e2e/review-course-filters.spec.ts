import { test, expect } from "@playwright/test";
import { cleanupTestUsers, createAuthenticatedContext, TEST_EMAIL_PREFIX } from "./helpers/auth";

test.describe("review course picker filters", () => {
  test.beforeAll(async () => {
    await cleanupTestUsers();
  });

  test.afterAll(async () => {
    await cleanupTestUsers();
  });

  test("narrows the course list by discipline, year and double degree", async ({ browser }) => {
    const context = await createAuthenticatedContext(browser, `${TEST_EMAIL_PREFIX}filters@uwo.ca`);
    const page = await context.newPage();
    await page.goto("/review/new");

    const courseButton = (code: string) => page.getByRole("button", { name: new RegExp(`^${code}`) });

    await page.getByLabel("Discipline").selectOption("first-year");
    await expect(courseButton("ES 1050")).toBeVisible();
    await expect(courseButton("ECE 2205A/B")).toHaveCount(0);

    await page.getByLabel("Discipline").selectOption("electrical");
    await page.getByLabel("Year").selectOption("2");
    await expect(courseButton("ECE 2205A/B")).toBeVisible();

    // AISE courses only show up once the double degree is picked.
    await expect(courseButton("AISE 2205A/B")).toHaveCount(0);
    await page.getByLabel("Double degree").selectOption("aise");
    await expect(courseButton("AISE 2205A/B")).toBeVisible();

    await courseButton("AISE 2205A/B").click();
    await expect(courseButton("AISE 2205A/B")).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.getByLabel("Discipline")).toHaveValue("");

    await context.close();
  });
});

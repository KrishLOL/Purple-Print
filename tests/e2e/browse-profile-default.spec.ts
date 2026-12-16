import { test, expect } from "@playwright/test";
import { cleanupTestUsers, createAuthenticatedContext, TEST_EMAIL_PREFIX } from "./helpers/auth";
import { query } from "./helpers/db";

test.describe("browse defaults to the student's program", () => {
  test.beforeAll(async () => {
    await cleanupTestUsers();
  });

  test.afterAll(async () => {
    await cleanupTestUsers();
  });

  test("a bare /browse starts on the profile's discipline and double degree, and can be cleared", async ({
    browser,
  }) => {
    const email = `${TEST_EMAIL_PREFIX}browse-default@uwo.ca`;
    const context = await createAuthenticatedContext(browser, email);
    await query(
      `UPDATE "User" SET "disciplineId" = (SELECT id FROM "Discipline" WHERE slug = 'mechanical'),
                         "doubleDegreeId" = (SELECT id FROM "Discipline" WHERE slug = 'biomedical')
       WHERE email = $1`,
      [email],
    );
    const page = await context.newPage();

    await page.goto("/browse");
    await expect(page).toHaveURL(/discipline=mechanical(,|%2C)biomedical/);
    await expect(page.getByRole("button", { name: /Mechanical Engineering/ })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("button", { name: /Biomedical Engineering/ })).toHaveAttribute("aria-pressed", "true");

    // Clearing both stays cleared instead of snapping back to the profile.
    await page.getByRole("button", { name: /Mechanical Engineering/ }).click();
    await expect(page).toHaveURL(/discipline=biomedical/);
    await page.getByRole("button", { name: /Biomedical Engineering/ }).click();
    await expect(page).toHaveURL(/\/browse\?all$/);
    await expect(page.getByRole("button", { name: /Mechanical Engineering/ })).toHaveAttribute("aria-pressed", "false");

    // Filters in the URL win over the profile.
    await page.goto("/browse?discipline=civil");
    await expect(page).toHaveURL(/discipline=civil$/);

    await context.close();
  });
});

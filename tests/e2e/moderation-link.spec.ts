import { test, expect } from "@playwright/test";
import { cleanupTestUsers, createAuthenticatedContext, TEST_EMAIL_PREFIX } from "./helpers/auth";

test.describe("moderation link on the account page", () => {
  test.beforeAll(async () => {
    await cleanupTestUsers();
  });

  test.afterAll(async () => {
    await cleanupTestUsers();
  });

  test("moderators see a link to the moderation queue", async ({ browser }) => {
    const context = await createAuthenticatedContext(browser, `${TEST_EMAIL_PREFIX}mod-link@uwo.ca`, "MOD");
    const page = await context.newPage();

    await page.goto("/me");
    await page.getByRole("link", { name: /Moderation/ }).click();
    await expect(page).toHaveURL(/\/admin\/moderation$/);
    await expect(page.getByRole("heading", { name: "Moderation", level: 1 })).toBeVisible();
    await context.close();
  });

  test("students don't see the link", async ({ browser }) => {
    const context = await createAuthenticatedContext(browser, `${TEST_EMAIL_PREFIX}student-link@uwo.ca`);
    const page = await context.newPage();

    await page.goto("/me");
    await expect(page.getByRole("heading", { name: "My account" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Moderation/ })).toHaveCount(0);
    await context.close();
  });
});

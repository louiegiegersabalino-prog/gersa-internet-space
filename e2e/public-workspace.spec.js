import { expect, test } from "@playwright/test";

test("public homepage renders its current product description", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/GERSA Internet Space/);
  await expect(page.getByRole("heading", { name: /Your world\./ })).toBeVisible();
  await expect(page.getByText(/private files and creative projects/i)).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  if (test.info().project.name === "mobile-chromium") {
    const dimensions = await page.evaluate(() => ({
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth
    }));
    expect(dimensions.documentWidth).toBeLessThanOrEqual(dimensions.viewportWidth);
  }
});

test("member login dialog opens and can be dismissed without submitting credentials", async ({ page }) => {
  await page.goto("/");
  if (test.info().project.name === "mobile-chromium") {
    await page.getByRole("button", { name: "Toggle menu" }).click();
  }
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("heading", { name: "Welcome back" })).toHaveCount(0);
});

test("registration dialog exposes the expected required fields", async ({ page }) => {
  await page.goto("/");
  if (test.info().project.name === "mobile-chromium") {
    await page.getByRole("button", { name: "Get started free" }).click();
  } else {
    await page.getByRole("button", { name: /Create account/i }).first().click();
  }
  await expect(page.getByRole("heading", { name: "Create your account" })).toBeVisible();
  await expect(page.getByLabel("Display name")).toBeVisible();
  await expect(page.getByLabel("Email address")).toBeVisible();
  await expect(page.getByLabel("Password")).toBeVisible();
});

test("mobile navigation opens and exposes the feature links", async ({ page }) => {
  test.skip(test.info().project.name !== "mobile-chromium", "Mobile viewport only.");
  await page.goto("/");
  await page.getByRole("button", { name: "Toggle menu" }).click();
  await expect(page.getByRole("link", { name: "Features" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Our vision" })).toBeVisible();
});

test("keyboard navigation reaches the GERSA home link", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAttribute("aria-label", "GERSA home");
});

test("signed-out visitors cannot view the separate admin dashboard or Self-Audit", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "Welcome back" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Admin Dashboard" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "GERSA Self-Audit" })).toHaveCount(0);
});

import { test, expect } from "@playwright/test";
test("desktop health, theme and navigation", async ({ page }) => {
  await page.route("**/api/v1/health", (r) =>
    r.fulfill({ json: { status: "ok", ready: true } }),
  );
  await page.route("**/api/v1/topics", (r) =>
    r.fulfill({ json: { items: [] } }),
  );
  await page.goto("/");
  await expect(page.getByText("● 正常")).toHaveCount(2);
  await expect(page.getByText("目前沒有議題")).toBeVisible();
  await page.getByLabel("淺色").click();
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/light/);
  await page.getByLabel("切換側欄").click();
  await page.getByText("查看服務狀態").click();
  await expect(page.locator("h1")).toHaveText("服務狀態");
});
test("mobile drawer and mock worker", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("http://127.0.0.1:3111/");
  await expect(page.getByText("通勤月票", { exact: false })).toBeVisible({
    timeout: 15000,
  });
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
  await page.getByLabel("開啟選單").click();
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "服務狀態" })
    .click();
  await expect(page.locator("h1")).toHaveText("服務狀態");
});
test("live never uses mock data on database outage", async ({ page }) => {
  await page.route("**/api/v1/health", (r) =>
    r.fulfill({
      status: 503,
      json: { code: "DATABASE_UNAVAILABLE", message: "暫時無法使用" },
    }),
  );
  await page.goto("http://127.0.0.1:3112/");
  await expect(page.getByText("● 無法連線")).toBeVisible();
  await expect(page.getByText("議題收集尚未啟用")).toBeVisible();
  await expect(page.getByText("模擬資料")).toHaveCount(0);
});

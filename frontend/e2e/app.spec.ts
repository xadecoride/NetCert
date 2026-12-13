import { expect, test } from "@playwright/test";

const API_URL = process.env.E2E_API_URL ?? "http://localhost:8080";

test("landing: HUD hero, 2D topology (no 3D canvas), Ctrl+K palette", async ({ page, request }) => {
  const created = await request.post(`${API_URL}/api/v1/auth/tokens`);
  const { token } = await created.json();
  await page.addInitScript((t) => localStorage.setItem("netcert_token", t), token);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("TOPOLOGY / 2D").first()).toBeVisible();
  // 3D удалена: канвасов на лендинге быть не должно
  await expect(page.locator("canvas")).toHaveCount(0);
  // Командная палитра по Ctrl+K
  await page.keyboard.press("Control+k");
  const input = page.getByPlaceholder("Type a command or search…");
  await expect(input).toBeVisible();
  await input.fill("exams");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/exams/);
});

test("auth: token creation one-time reveal flow lands on dashboard", async ({ page }) => {
  await page.goto("/auth");
  // первый клик переключает режим, второй - реально выпускает токен
  await page.getByRole("button", { name: /create new token/i }).click();
  await page.getByRole("button", { name: /create new token/i }).click();
  const tokenInput = page.locator("#issued-token");
  await expect(tokenInput).toBeVisible();
  const value = await tokenInput.inputValue();
  expect(value).toMatch(/^[A-Za-z0-9_-]{43}$/);
  await page.getByLabel(/I saved my token/i).check();
  await page.getByRole("button", { name: /use this token/i }).click();
  await expect(page).toHaveURL(/\/dashboard/);
});

test("exam: keyboard answer, Space pause, ArrowRight next", async ({ page, request }) => {
  const created = await request.post(`${API_URL}/api/v1/auth/tokens`);
  expect(created.ok()).toBeTruthy();
  const { token } = await created.json();
  await page.addInitScript((t) => localStorage.setItem("netcert_token", t), token);

  await page.goto("/exams");
  const firstExam = page.locator('a[href^="/exams/"]').first();
  await firstExam.click();
  await page.getByRole("button", { name: /start exam/i }).first().click();

  // Экран вопроса: счётчик 1/N в шапке
  await expect(page.getByText(/1\/\d+/).first()).toBeVisible({ timeout: 15_000 });

  // Цифра 1 выбирает первый вариант (буква A)
  await page.keyboard.press("1");
  await expect(page.getByRole("button", { name: /^[AB]./ }).first()).toBeVisible();

  // Space ставит на паузу, второй Space снимает
  await page.keyboard.press("Space");
  await expect(page.getByRole("dialog", { name: "Paused" })).toBeVisible();
  await page.keyboard.press("Space");
  await expect(page.getByRole("dialog", { name: "Paused" })).toBeHidden();

  // ArrowRight переходит к следующему вопросу
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText(/2\/\d+/).first()).toBeVisible();
});

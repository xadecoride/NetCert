import { defineConfig } from "@playwright/test";

/* E2E против уже запущенного стека (docker compose на 3000/8080
   или проверочный на 13000/18080). Пример:
   E2E_BASE_URL=http://localhost:13000 E2E_API_URL=http://localhost:18080 npm run test:e2e */
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  workers: 1,
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    headless: true,
  },
});

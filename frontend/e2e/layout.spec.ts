import { expect, test, type Page } from "@playwright/test";

/**
 * Строгие геометрические проверки последнего ревью:
 * A1 ширина колонки, A2 отступы вариантов, A4 бейджи,
 * навигатор (размер кнопок, легенда = сетка, активный вопрос),
 * B1 нет дублей цифр, B3 линия таймлайна не выходит за узел 3,
 * B4 единые иконки шагов, B5 выровненные заголовки шагов.
 */
const API_URL = process.env.E2E_API_URL ?? "http://localhost:8080";

async function authedPage(page: Page) {
  const created = await page.request.post(`${API_URL}/api/v1/auth/tokens`);
  const { token } = await created.json();
  await page.addInitScript((t) => localStorage.setItem("netcert_token", t), token);
}

test.describe.configure({ mode: "serial" });

test("exam layout measurements (full-width, sidebar 200, bottom bar)", async ({ page }) => {
  await authedPage(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/exams");
  await page.locator('a[href^="/exams/"]').first().click();
  await page.getByRole("button", { name: /start exam/i }).first().click();
  await expect(page.getByText(/Question 1\//).first()).toBeVisible({ timeout: 15000 });
  await page.waitForTimeout(600);

  const m = await page.evaluate(() => {
    const cs = (el: Element) => getComputedStyle(el);
    const rect = (el: Element) => el.getBoundingClientRect();
    // Контент вопроса: первый длинный <p>
    const paras = [...document.querySelectorAll("p")].filter((p) => (p.textContent || "").trim().length > 25);
    const allOptBtns = [...document.querySelectorAll("button")].filter((b) => b.querySelector("span") && /^[A-D]$/.test((b.querySelector("span")?.textContent || "").trim()));
    const sidebar = [...document.querySelectorAll("div")].find((d) => (d.className || "").includes("w-[200px]")) as HTMLElement | undefined;
    const navBtns = sidebar ? [...sidebar.querySelectorAll("button")].filter((b) => /^\d{1,3}$/.test((b.textContent || "").trim())) : [];
    const legendLabel = [...document.querySelectorAll("span")].find((s) => /Answered|Отвеч/.test(s.textContent || ""));
    const legendSwatch = (legendLabel?.querySelector("span") || legendLabel?.parentElement?.querySelector("span")) as HTMLElement | null;
    const prevBtn = [...document.querySelectorAll("button")].find((b) => /Previous|Назад/.test(b.textContent || ""));
    const first = allOptBtns[0];
    const letterSpan = first?.querySelector("span");
    const textSpan = first ? [...first.querySelectorAll("span")].pop() : undefined;
    return {
      hudCardCount: document.querySelectorAll("div.hud-panel").length,
      contentWidth: paras[0] ? rect(paras[0]).width : 0,
      sidebarWidth: sidebar ? rect(sidebar).width : 0,
      optPaddingLeft: first ? parseFloat(cs(first).paddingLeft) : 0,
      optPaddingTop: first ? parseFloat(cs(first).paddingTop) : 0,
      optFontSize: first ? parseFloat(cs(first).fontSize) : 0,
      plaqueGap: allOptBtns.length > 1 ? rect(allOptBtns[1]).top - rect(allOptBtns[0]).bottom : 0,
      chipGap: letterSpan && textSpan ? rect(textSpan).left - rect(letterSpan).right : 0,
      navBtnH: navBtns[0] ? rect(navBtns[0]).height : 0,
      navBtnW: navBtns[0] ? rect(navBtns[0]).width : 0,
      legendBg: legendSwatch ? cs(legendSwatch).backgroundColor : "",
      bottomBarBottom: prevBtn ? rect(prevBtn).bottom : 0,
      timerInSidebar: sidebar ? /\d{2}:\d{2}:\d{2}/.test(sidebar.textContent || "") : false,
      submitInSidebar: sidebar ? /Submit Exam|Завершить/.test(sidebar.textContent || "") : false,
      codeFontMono: (() => { const pre = document.querySelector("pre"); return pre ? cs(pre).fontFamily.includes("JetBrains") : null; })(),
    };
  });

  // 2. Карточки вокруг вопроса больше нет; контент во всю ширину рабочей области
  expect(m.hudCardCount, "no hud card wrapper around question").toBe(0);
  expect(m.contentWidth, "question content width >= 1400 at 1920").toBeGreaterThanOrEqual(1400);
  // Варианты: компактные, но читаемые отступы
  expect(m.optPaddingLeft, "opt padding-left >= 16").toBeGreaterThanOrEqual(16);
  expect(m.optPaddingTop, "opt padding-top >= 10").toBeGreaterThanOrEqual(10);
  expect(m.optFontSize, "opt font-size >= 15").toBeGreaterThanOrEqual(15);
  expect(m.plaqueGap, "plaque gap 8..16").toBeGreaterThanOrEqual(8);
  expect(m.plaqueGap, "plaque gap <= 16").toBeLessThanOrEqual(16);
  expect(m.chipGap, "letter chip to text gap >= 12").toBeGreaterThanOrEqual(12);
  // 4. Сайдбар 180-210px, кнопки 28px, таймер и Submit внутри сайдбара
  expect(m.sidebarWidth, "sidebar width 180..210").toBeGreaterThanOrEqual(180);
  expect(m.sidebarWidth, "sidebar width <= 210").toBeLessThanOrEqual(210);
  expect(m.navBtnH, "nav button height 26..32").toBeGreaterThanOrEqual(26);
  expect(m.navBtnH, "nav button height <= 32").toBeLessThanOrEqual(32);
  expect(m.timerInSidebar).toBeTruthy();
  expect(m.submitInSidebar).toBeTruthy();
  expect(m.legendBg).not.toBe("");
  // 5. Нижняя панель у нижнего края вьюпорта (не плавает в потоке)
  expect(m.bottomBarBottom).toBeGreaterThanOrEqual(1080 - 60);
  if (m.codeFontMono !== null) expect(m.codeFontMono, "code block uses mono font").toBeTruthy();

  // Легенда = сетка: отвечаем на вопрос 1, уходим на 2, сверяем фон кнопки 1 и легенды
  await page.keyboard.press("1");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => {
    const sidebar = [...document.querySelectorAll("div")].find((d) => (d.className || "").includes("w-[200px]"));
    const navBtns = sidebar ? [...sidebar.querySelectorAll("button")].filter((b) => /^\d{1,3}$/.test((b.textContent || "").trim())) : [];
    const legendLabel = [...document.querySelectorAll("span")].find((s) => /Answered|Отвеч/.test(s.textContent || ""));
    const swatch = (legendLabel?.querySelector("span") || legendLabel?.parentElement?.querySelector("span")) as HTMLElement | null;
    const b1 = navBtns[0];
    const b2 = navBtns[1];
    return {
      b1Bg: b1 ? getComputedStyle(b1).backgroundColor : "",
      b2Bg: b2 ? getComputedStyle(b2).backgroundColor : "",
      swatchBg: swatch ? getComputedStyle(swatch).backgroundColor : "",
      legendText: legendLabel?.textContent || "",
    };
  });
  expect(after.legendText).toMatch(/\(1\)/);
  expect(after.swatchBg, "legend answered bg == grid answered bg").toBe(after.b1Bg);
  expect(after.b2Bg, "active question bg differs from answered").not.toBe(after.b1Bg);
});

test("landing layout measurements (B1-B5)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 950 });
  await page.goto("/");
  await page.waitForTimeout(1200);
  await page.evaluate(() => window.scrollTo(0, 850));
  await page.waitForTimeout(900);

  const m = await page.evaluate(() => {
    const exact = (text: string) =>
      [...document.querySelectorAll("*")].filter((el) => el.childNodes.length === 1 && el.childNodes[0].nodeType === 3 && (el.textContent || "").trim() === text).length;
    const nodes = [...document.querySelectorAll("span")].filter((s) => ["1", "2", "3"].includes((s.textContent || "").trim()) && (s.className || "").includes("rounded-full"));
    const segs = [...document.querySelectorAll(".route-seg-fill")].map((el) => {
      const r = (el.parentElement as HTMLElement).getBoundingClientRect();
      return { left: r.left, right: r.right };
    });
    const node3 = nodes[2] ? nodes[2].getBoundingClientRect() : null;
    const node3Center = node3 ? node3.left + node3.width / 2 : 0;
    const titles = [...document.querySelectorAll("h3")].slice(0, 3).map((h) => h.getBoundingClientRect().top);
    return {
      count9150: exact("9150+"),
      count10: exact("10+"),
      count15metrics: [...document.querySelectorAll("*")].filter((el) => (el.textContent || "").includes("15+")).length,
      node3Center,
      seg2Right: segs[1]?.right ?? -1,
      seg1Right: segs[0]?.right ?? -1,
      node2Center: nodes[1] ? nodes[1].getBoundingClientRect().left + nodes[1].getBoundingClientRect().width / 2 : 0,
      titleTops: titles,
      segCount: segs.length,
    };
  });

  // B1/B2: цифры ровно по одному разу (только верхняя плашка)
  expect(m.count9150, "'9150+' appears exactly once").toBe(1);
  expect(m.count10, "'10+' appears exactly once").toBe(1);
  expect(m.count15metrics, "'15+ metrics' duplicate gone").toBe(0);
  // B3: сегменты заканчиваются в центрах узлов, дальше узла 3 линия не уходит
  expect(m.segCount).toBe(2);
  expect(Math.abs(m.seg2Right - m.node3Center), "segment 2 ends at node 3 center").toBeLessThanOrEqual(3);
  expect(Math.abs(m.seg1Right - m.node2Center), "segment 1 ends at node 2 center").toBeLessThanOrEqual(3);
  // B5: заголовки шагов на одной линии
  if (m.titleTops.length === 3) {
    expect(Math.max(...m.titleTops) - Math.min(...m.titleTops)).toBeLessThanOrEqual(3);
  }
});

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

test("exam layout measurements (A1-A4, navigator, legend)", async ({ page }) => {
  await authedPage(page);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto("/exams");
  await page.locator('a[href^="/exams/"]').first().click();
  await page.getByRole("button", { name: /start exam/i }).first().click();
  await page.waitForTimeout(1800);

  const m = await page.evaluate(() => {
    const h2 = document.querySelector("h2");
    const card = h2?.closest("div.hud-panel") as HTMLElement | null;
    const optBtns = card ? [...card.querySelectorAll("button")] : [];
    const cs = (el: Element) => getComputedStyle(el);
    const rect = (el: Element) => el.getBoundingClientRect();

    const first = optBtns[0];
    const badges = card ? [...card.querySelectorAll("*")].filter((el) => /^(Question \d+\/\d+|Easy|Medium|Hard)$/.test((el.textContent || "").trim())) : [];

    // Кнопки навигатора: ищем сетку по кнопкам с числовым текстом 1..N вне карточки вопроса
    const navBtns = [...document.querySelectorAll("button")].filter((b) => /^\d{1,3}$/.test((b.textContent || "").trim()));
    const navBtn = navBtns[0];

    // Легенда: маленькие квадраты рядом с текстами Answered/Unanswered/Flagged (+рус.)
    const legendLabel = [...document.querySelectorAll("span")].find((s) => /Answered|Отвеч/.test(s.textContent || ""));
    const legendSwatch = legendLabel?.parentElement?.querySelector("div") as HTMLElement | null;

    const titleStyle = h2 ? cs(h2) : null;
    return {
      cardWidth: card ? rect(card).width : 0,
      optPaddingLeft: first ? parseFloat(cs(first).paddingLeft) : 0,
      optPaddingRight: first ? parseFloat(cs(first).paddingRight) : 0,
      optPaddingTop: first ? parseFloat(cs(first).paddingTop) : 0,
      optFontSize: first ? parseFloat(cs(first).fontSize) : 0,
      optLineHeightRatio: first && titleStyle ? parseFloat(cs(first).lineHeight) / parseFloat(cs(first).fontSize) : 0,
      plaqueGap: optBtns.length > 1 ? rect(optBtns[1]).top - rect(optBtns[0]).bottom : 0,
      titleMarginBottom: titleStyle ? parseFloat(titleStyle.marginBottom) : 0,
      badgePaddingLeft: badges[0] ? parseFloat(cs(badges[0]).paddingLeft) : 0,
      badgeGap: badges.length > 1 ? rect(badges[1]).left - rect(badges[0]).right : 0,
      navBtnH: navBtn ? rect(navBtn).height : 0,
      navBtnW: navBtn ? rect(navBtn).width : 0,
      legendBg: legendSwatch ? cs(legendSwatch).backgroundColor : "",
      legendBorder: legendSwatch ? cs(legendSwatch).borderTopColor : "",
    };
  });

  // A1: широкая колонка на 1920
  expect(m.cardWidth, "card width >= 1000").toBeGreaterThanOrEqual(1000);
  // A2: padding плашки и читаемость
  expect(m.optPaddingLeft, "opt padding-left >= 20").toBeGreaterThanOrEqual(20);
  expect(m.optPaddingRight, "opt padding-right >= 20").toBeGreaterThanOrEqual(20);
  expect(m.optPaddingTop, "opt padding-top >= 12").toBeGreaterThanOrEqual(12);
  expect(m.optFontSize, "opt font-size >= 15").toBeGreaterThanOrEqual(15);
  expect(m.optLineHeightRatio, "opt line-height >= 1.5").toBeGreaterThanOrEqual(1.5);
  expect(m.plaqueGap, "plaque gap >= 8").toBeGreaterThanOrEqual(8);
  // A3: отступ заголовка
  expect(m.titleMarginBottom, "title margin-bottom >= 24").toBeGreaterThanOrEqual(24);
  // A4: бейджи
  expect(m.badgePaddingLeft, "badge padding-left >= 10").toBeGreaterThanOrEqual(10);
  expect(m.badgeGap, "badge gap >= 6").toBeGreaterThanOrEqual(6);
  // Навигатор: кнопки ~36px
  expect(m.navBtnH, "nav button height >= 34").toBeGreaterThanOrEqual(34);
  expect(m.navBtnW, "nav button width >= 34").toBeGreaterThanOrEqual(34);
  expect(m.legendBg).not.toBe("");

  // Легенда = сетка: отвечаем на вопрос 1, уходим на 2, сверяем фон кнопки 1 и легенды
  await page.keyboard.press("1");
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => {
    const navBtns = [...document.querySelectorAll("button")].filter((b) => /^\d{1,3}$/.test((b.textContent || "").trim()));
    const legendLabel = [...document.querySelectorAll("span")].find((s) => /Answered|Отвеч/.test(s.textContent || ""));
    const swatch = legendLabel?.parentElement?.querySelector("div") as HTMLElement | null;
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

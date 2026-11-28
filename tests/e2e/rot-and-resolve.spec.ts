import { expect, test } from "@playwright/test";

import { diagramLabels } from "../../src/data/diagram-labels.ts";
import { LOCALES, localizePath } from "../../src/i18n/locales.ts";
import { useTranslations } from "../../src/i18n/ui.ts";

// The game's case study is text and one small architecture diagram: no 3D
// figure, canvas, WebGL or network simulation.

/** Counts every canvas context the page asks for, before any script runs. */
const countContexts = () => {
  const counted = window as unknown as { contexts: unknown[] };
  counted.contexts = [];
  const prototype = HTMLCanvasElement.prototype;
  prototype.getContext = new Proxy(
    // Wrapped, not called here: the proxy forwards each call with its `this`.
    // eslint-disable-next-line @typescript-eslint/unbound-method
    prototype.getContext,
    {
      apply(target, canvas, args: unknown[]) {
        counted.contexts.push(args[0]);
        return Reflect.apply(target, canvas, args) as unknown;
      },
    },
  );
};

for (const locale of LOCALES) {
  const t = useTranslations(locale);
  const d = diagramLabels[locale];
  const url = localizePath("/projects/rot-and-resolve/", locale);

  test.describe(`Rot & Resolve case ${url}`, () => {
    test("is text and the architecture diagram, without canvas, WebGL or script files", async ({
      page,
    }) => {
      await page.addInitScript(countContexts);
      const scripts: string[] = [];
      page.on("request", (request) => {
        if (request.resourceType() === "script") scripts.push(request.url());
      });
      await page.goto(url, { waitUntil: "networkidle" });
      await page.evaluate(() => {
        window.scrollTo(0, document.body.scrollHeight);
      });
      await expect(page.locator("canvas, video, iframe")).toHaveCount(0);
      // No simulation controls: the article's only interactive elements are
      // its links and the focusable diagram frame.
      await expect(
        page.locator("article").locator("button, input, select, textarea"),
      ).toHaveCount(0);
      expect(
        await page.evaluate(
          () => (window as unknown as { contexts: unknown[] }).contexts,
        ),
      ).toEqual([]);
      expect(scripts).toEqual([]);
      // One figure: the architecture diagram.
      await expect(page.locator("article figure")).toHaveCount(1);
      await expect(page.locator("article svg[role='img']")).toHaveCount(1);
    });

    test("shows the small architecture diagram with its caption", async ({
      page,
    }) => {
      await page.goto(url);
      const figure = page.locator("figure#diagram");
      const diagram = figure.getByRole("img", {
        name: t("project.architecture"),
      });
      await expect(diagram).toBeVisible();
      for (const label of [
        d.client,
        d.server,
        d.combat,
        d.body,
        d.items,
        d.ai,
        "C# · Unity 6 · FishNet",
      ]) {
        await expect(diagram).toContainText(label);
      }
      await expect(figure.locator("figcaption")).toHaveText(
        `${t("project.figure")} 1. ${t("project.architecture")}. ${t("project.illustration")}`,
      );
      // It follows the facts and comes before the role and choices.
      const order = await page.evaluate(() => {
        const all = [...document.querySelectorAll("*")];
        const at = (selector: string) =>
          all.findIndex((el) => el.matches(selector));
        return [
          at(".story h2"),
          at("#facts"),
          at("#diagram"),
          at("#diagram ~ .prose h2"),
        ];
      });
      expect(order.every((position) => position > -1)).toBe(true);
      expect(order).toEqual([...order].sort((a, b) => a - b));
    });
  });
}

test.describe("diagram size", () => {
  test("stays at its own width on a wide screen", async ({ page }, info) => {
    test.skip(info.project.name !== "desktop");
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/projects/rot-and-resolve/");
    const svg = page.locator("#diagram svg");
    const width = await svg.evaluate((el) => el.getBoundingClientRect().width);
    // 640 is the viewBox width: the 13px labels are drawn at 13px.
    expect(width).toBeLessThanOrEqual(640.5);
    expect(width).toBeGreaterThan(600);
    const column = await page
      .locator(".case-study")
      .evaluate((el) => el.getBoundingClientRect().width);
    expect(width).toBeLessThan(column);
  });

  test("scrolls sideways in its frame on a phone, without page overflow", async ({
    page,
  }) => {
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/projects/rot-and-resolve/");
      const frame = page.locator("#diagram .diagram-scroll");
      expect(
        await frame.evaluate((el) => el.scrollWidth > el.clientWidth),
      ).toBe(true);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await frame.focus();
      await page.keyboard.press("ArrowRight");
      await expect
        .poll(() => frame.evaluate((el) => el.scrollLeft))
        .toBeGreaterThan(0);
    }
  });
});

test.describe("renamed game case study", () => {
  for (const locale of LOCALES) {
    const from = localizePath("/projects/theone/", locale);
    const to = localizePath("/projects/rot-and-resolve/", locale);

    test(`${from} leads to ${to}`, async ({ page }) => {
      await page.goto(from);
      await expect(page).toHaveURL(to);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        "Rot & Resolve",
      );
    });
  }

  test("the old name is gone from every page in every language", async ({
    page,
  }) => {
    for (const locale of LOCALES) {
      for (const path of ["/", "/projects/rot-and-resolve/"]) {
        await page.goto(localizePath(path, locale));
        await expect(page.locator("body")).not.toContainText("TheOne");
        await expect(page).not.toHaveTitle(/TheOne/);
      }
    }
  });
});

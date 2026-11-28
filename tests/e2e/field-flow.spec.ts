import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { flowLabels } from "../../src/data/diagram-labels.ts";
import { LOCALES, localizePath } from "../../src/i18n/locales.ts";
import { useTranslations } from "../../src/i18n/ui.ts";

const PATH = "/projects/field-operations/";

/** Scrolls to a fraction of the pinned figure's scroll, from 0 to 1. */
const scrollFlow = async (page: Page, fraction: number) => {
  await page.evaluate((fraction) => {
    const track = document.querySelector<HTMLElement>(".field-flow");
    if (!track) throw new Error("No field flow");
    // Layout offsets, not the box on screen, which a reveal may still shift.
    let top = 0;
    for (
      let element: HTMLElement | null = track;
      element;
      element = element.offsetParent as HTMLElement | null
    )
      top += element.offsetTop;
    scrollTo(0, top + (track.offsetHeight - innerHeight) * fraction);
  }, fraction);
  // Scroll-driven animations take the new position on the next frame.
  await page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );
};

/** Each step's progress through its own animation, in list order, in tens of
 * percent so that a pixel of scroll rounding does not count. */
const stepProgress = (page: Page) =>
  page.locator("#diagram ol > li").evaluateAll((steps) =>
    steps.map((step) => {
      const [animation] = step.getAnimations();
      return (
        Math.round(
          (animation?.effect?.getComputedTiming().progress ?? 0) * 10,
        ) * 10
      );
    }),
  );

/** Every animation inside the figure. */
const figureAnimations = (page: Page) =>
  page.evaluate(() => {
    const figure = document.querySelector("#diagram");
    return document
      .getAnimations()
      .filter(
        (animation) =>
          animation.effect instanceof KeyframeEffect &&
          animation.effect.target instanceof Element &&
          figure?.contains(animation.effect.target),
      ).length;
  });

test.describe("field-to-office flow", () => {
  for (const locale of LOCALES) {
    const t = useTranslations(locale);

    test(`keeps the step list as the figure's content, in ${locale}`, async ({
      page,
    }) => {
      await page.goto(localizePath(PATH, locale));
      const figure = page.getByRole("figure", {
        name: new RegExp(t("project.flow")),
      });
      const list = figure.getByRole("list", { name: t("project.flow") });
      const { steps, outputs } = flowLabels[locale];
      await expect(list.locator(":scope > li > strong")).toHaveText([
        ...steps.map(({ title }) => title),
        outputs,
      ]);
      // The scene repeats the list with shapes only, out of the reading order.
      const scene = figure.locator(".scene");
      await expect(scene).toHaveAttribute("aria-hidden", "true");
      await expect(scene.locator(".station")).toHaveCount(5);
      await expect(scene.locator("img, svg, canvas")).toHaveCount(0);
    });
  }

  test("pins the figure while a report travels from the tablet to the documents", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(PATH);
    test.skip(
      !(await page.evaluate(() => CSS.supports("animation-timeline: view()"))),
    );
    const figure = page.locator("#diagram");
    const track = page.locator(".field-flow");
    expect(await figure.evaluate((el) => getComputedStyle(el).position)).toBe(
      "sticky",
    );
    expect(
      await track.evaluate((el) => el.getBoundingClientRect().height),
    ).toBeGreaterThan(2.5 * (page.viewportSize()?.height ?? 0));

    // Each step has its fifth of the scroll: the first is lit, the rest wait.
    await scrollFlow(page, 0.1);
    await expect.poll(() => stepProgress(page)).toEqual([50, 0, 0, 0, 0]);
    const sheet = page.locator(".sheet").first();
    expect(await sheet.evaluate((el) => getComputedStyle(el).opacity)).toBe(
      "0",
    );

    // Half way, the report waits in the office review queue.
    await scrollFlow(page, 0.5);
    await expect.poll(() => stepProgress(page)).toEqual([100, 100, 50, 0, 0]);
    expect(
      await figure.evaluate((el) => Math.round(el.getBoundingClientRect().top)),
    ).toBe(0);

    // At the end every step stays lit and the documents have come out.
    await scrollFlow(page, 1);
    await expect
      .poll(() => stepProgress(page))
      .toEqual([100, 100, 100, 100, 100]);
    await expect
      .poll(() => sheet.evaluate((el) => getComputedStyle(el).opacity))
      .toBe("1");
    await expect(page.locator(".report")).toHaveCSS("opacity", "0");
  });

  for (const locale of LOCALES) {
    test(`shows the whole pinned figure on screen, in ${locale}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.goto(localizePath(PATH, locale));
      await scrollFlow(page, 0.3);
      const { top, bottom, height } = await page
        .locator("#diagram")
        .evaluate((figure) => {
          const boxes = [...figure.children].map((child) =>
            child.getBoundingClientRect(),
          );
          return {
            top: Math.min(...boxes.map((box) => box.top)),
            bottom: Math.max(...boxes.map((box) => box.bottom)),
            height: innerHeight,
          };
        });
      expect(top).toBeGreaterThanOrEqual(0);
      expect(bottom).toBeLessThanOrEqual(height);
    });
  }

  for (const mode of ["reduce", "unsupported"] as const) {
    test(`draws the whole flow at once and keeps it still: ${mode}`, async ({
      page,
    }) => {
      await page.emulateMedia({
        reducedMotion: mode === "reduce" ? "reduce" : "no-preference",
      });
      if (mode === "unsupported") {
        await page.route("**/*.css", async (route) => {
          const response = await route.fetch();
          const css = await response.text();
          await route.fulfill({
            response,
            body: css.replaceAll(
              /@supports\s*\(animation-timeline:\s*view\(\)\)/g,
              "@supports (portfolio-unsupported: true)",
            ),
          });
        });
      }
      await page.goto(PATH);
      const figure = page.locator("#diagram");
      expect(await figure.evaluate((el) => getComputedStyle(el).position)).toBe(
        "static",
      );
      expect(await figureAnimations(page)).toBe(0);
      // No pinned scroll: the track is only as tall as the figure.
      expect(
        await page
          .locator(".field-flow")
          .evaluate(
            (el) =>
              el.getBoundingClientRect().height -
              (el.firstElementChild?.getBoundingClientRect().height ?? 0),
          ),
      ).toBeCloseTo(0);
      await expect(page.locator(".report")).toBeHidden();
      for (const sheet of await page.locator(".sheet").all()) {
        await expect(sheet).toHaveCSS("opacity", "1");
      }
      await expect(figure.locator("ol > li")).toHaveCount(5);
      await figure.scrollIntoViewIfNeeded();
      await expect(figure.locator("figcaption")).toBeInViewport();
    });
  }

  for (const width of [320, 390, 1024, 1440]) {
    test(`fits a ${String(width)} px screen without overflow`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const locale of LOCALES) {
        await page.goto(localizePath(PATH, locale));
        await scrollFlow(page, 0.5);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        ).toBe(0);
        // The scene clips anything wider than itself, so its numbers and
        // labels must fit inside it, not merely be cut off.
        const { scene, boxes } = await page
          .locator(".scene")
          .evaluate((element) => ({
            scene: element.getBoundingClientRect().toJSON() as DOMRect,
            boxes: [...element.querySelectorAll(".badge, .zone-label, .sheet")]
              .map((child) => child.getBoundingClientRect())
              .map(({ left, right, top, bottom }) => ({
                left,
                right,
                top,
                bottom,
              })),
          }));
        expect(boxes.length).toBe(10);
        for (const box of boxes) {
          expect(box.left).toBeGreaterThanOrEqual(scene.left);
          expect(box.right).toBeLessThanOrEqual(scene.right);
          expect(box.top).toBeGreaterThanOrEqual(scene.top);
          expect(box.bottom).toBeLessThanOrEqual(scene.bottom);
        }
      }
    });
  }

  test("adds no script file to the page", async ({ page }) => {
    // The figure is CSS only. An external module script on the page made
    // Chrome skip the view transition into it under load.
    await page.goto(PATH);
    await expect(page.locator("script[src]")).toHaveCount(0);
  });

  test("reaches the figure from the section index with the keyboard", async ({
    page,
  }) => {
    await page.goto(PATH);
    const entry = page
      .getByRole("navigation", { name: "On this page" })
      .getByRole("link", { name: /Field-to-office flow/ });
    await entry.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`${PATH}#diagram`);
    await expect(page.locator("#diagram ol > li").first()).toBeInViewport();
  });

  for (const colorScheme of ["light", "dark"] as const) {
    for (const fraction of [0.1, 0.5, 1]) {
      test(`has no detectable accessibility violations at ${String(fraction)} of the flow, ${colorScheme} theme`, async ({
        page,
      }) => {
        await page.emulateMedia({
          colorScheme,
          reducedMotion: "no-preference",
        });
        await page.goto(PATH);
        await scrollFlow(page, fraction);
        const results = await new AxeBuilder({ page })
          .include("#diagram")
          .withTags([
            "wcag2a",
            "wcag2aa",
            "wcag21a",
            "wcag21aa",
            "wcag22aa",
            "best-practice",
          ])
          .analyze();
        expect(results.violations).toEqual([]);
      });
    }
  }
});

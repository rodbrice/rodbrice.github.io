import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { LOCALES, localizePath } from "../../src/i18n/locales.ts";

const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };

/** Waits two frames, so scroll-driven animations take the new position. */
const settle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );

/** The top of an element in the document, from layout offsets. */
const documentTop = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    let top = 0;
    for (
      let element = document.querySelector<HTMLElement>(selector);
      element;
      element = element.offsetParent as HTMLElement | null
    )
      top += element.offsetTop;
    return top;
  }, selector);

/** Scrolls to a fraction, from 0 to 1, of the time "How I work" is pinned. */
const scrollApproach = async (page: Page, fraction: number) => {
  const top = await documentTop(page, "#approach");
  await page.evaluate(
    ({ top, fraction }) => {
      const section = document.querySelector<HTMLElement>("#approach");
      const pinned = (section?.offsetHeight ?? 0) - innerHeight;
      scrollTo(0, top + Math.max(0, pinned) * fraction);
    },
    { top, fraction },
  );
  await settle(page);
};

/** Puts the experience timeline's top at a fraction of the viewport height. */
const scrollTimeline = async (page: Page, fraction: number) => {
  const top = await documentTop(page, "#experience .timeline");
  await page.evaluate(
    ({ top, fraction }) => {
      scrollTo(0, top - innerHeight * fraction);
    },
    { top, fraction },
  );
  await settle(page);
};

/** The steps' horizontal shift, and the first and last card's edges, against
 * the window that clips them. */
const approachLayout = (page: Page) =>
  page.evaluate(() => {
    const box = (selector: string) => {
      const element = document.querySelector(selector);
      if (!element) throw new Error(`No ${selector}`);
      return element.getBoundingClientRect();
    };
    const window = box("#approach .steps-window");
    const first = box("#approach .steps > li:first-child");
    const last = box("#approach .steps > li:last-child");
    return {
      sectionHeight: box("#approach").height,
      stageTop: box("#approach .approach-stage").top,
      firstLeft: first.left - window.left,
      lastRight: last.right - window.right,
      progress: getComputedStyle(
        document.querySelector("#approach .approach-progress > span") ??
          document.body,
      ).scale,
    };
  });

const nameWeight = (page: Page) =>
  page.evaluate(() =>
    Number(
      getComputedStyle(document.querySelector(".name") ?? document.body)
        .fontWeight,
    ),
  );

const railScale = (page: Page) =>
  page.evaluate(() => {
    const scale = getComputedStyle(
      document.querySelector(".timeline .rail") ?? document.body,
    ).scale;
    return scale === "none" ? 1 : Number(scale.split(" ")[1] ?? 1);
  });

const entriesLit = (page: Page) =>
  page
    .locator(".timeline li")
    .evaluateAll((entries) =>
      entries.map((entry) =>
        Number(getComputedStyle(entry).getPropertyValue("--entry-lit")),
      ),
    );

/**
 * Loads the home page as a browser without scroll-driven animations: the
 * stylesheet's `@supports (animation-timeline: view())` blocks no longer
 * apply and `CSS.supports()` answers no, so motion.ts takes over.
 */
async function withoutScrollTimelines(page: Page) {
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (...args: [string, string?]) =>
      args.join(":").includes("animation-timeline")
        ? false
        : supports(...(args as [string]));
  });
  await page.route("**/*.css", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()).replaceAll(
        /@supports\s*\(animation-timeline:\s*view\(\)\)/g,
        "@supports (portfolio-unsupported: true)",
      ),
    });
  });
}

test.describe("sections that move with scrolling", () => {
  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
  });

  for (const mode of ["native", "fallback"] as const) {
    test.describe(
      mode === "native" ? "with CSS alone" : "with motion.ts",
      () => {
        test.beforeEach(async ({ page }) => {
          await page.setViewportSize(DESKTOP);
          if (mode === "fallback") await withoutScrollTimelines(page);
          await page.goto("/");
          if (mode === "native")
            test.skip(
              !(await page.evaluate(() =>
                CSS.supports("animation-timeline: view()"),
              )),
              "Scroll-driven animations are not supported",
            );
          // The opening's letters settle before the name is measured.
          await page.waitForTimeout(1500);
        });

        test("drives each section by the scroll position", async ({ page }) => {
          const root = page.locator("html");
          if (mode === "fallback")
            await expect(root).toHaveAttribute("data-scroll-fallback");
          else await expect(root).not.toHaveAttribute("data-scroll-fallback");

          // The name gains weight over the first screen.
          expect(await nameWeight(page)).toBe(700);
          await page.evaluate(() => {
            scrollTo(0, innerHeight * 0.3);
          });
          await settle(page);
          expect(await nameWeight(page)).toBeCloseTo(800, -1);
          await page.evaluate(() => {
            scrollTo(0, innerHeight);
          });
          await settle(page);
          expect(await nameWeight(page)).toBe(900);

          // "How I work" stays pinned while its cards pass sideways.
          await scrollApproach(page, 0);
          const start = await approachLayout(page);
          expect(start.sectionHeight).toBeGreaterThan(DESKTOP.height * 2);
          expect(Math.abs(start.stageTop)).toBeLessThanOrEqual(2);
          expect(start.firstLeft).toBeGreaterThanOrEqual(0);
          expect(start.lastRight).toBeGreaterThan(0);
          expect(start.progress).toBe("0 1");

          await scrollApproach(page, 0.5);
          const middle = await approachLayout(page);
          expect(Math.abs(middle.stageTop)).toBeLessThanOrEqual(2);
          expect(middle.firstLeft).toBeLessThan(0);
          expect(middle.lastRight).toBeGreaterThan(0);

          await scrollApproach(page, 1);
          const end = await approachLayout(page);
          expect(Math.abs(end.stageTop)).toBeLessThanOrEqual(2);
          expect(Math.abs(end.lastRight)).toBeLessThanOrEqual(1);
          expect(Number(end.progress.split(" ")[0])).toBeCloseTo(1, 2);

          // The experience rail draws itself down as the screen's middle passes,
          // lighting each entry's dot on the way.
          await scrollTimeline(page, 0.8);
          expect(await railScale(page)).toBe(0);
          expect(new Set(await entriesLit(page))).toEqual(new Set([0]));
          await page.evaluate(() => {
            const timeline = document.querySelector("#experience .timeline");
            if (!timeline) throw new Error("No timeline");
            const { top, height } = timeline.getBoundingClientRect();
            scrollBy(0, top + height / 2 - innerHeight / 2);
          });
          await settle(page);
          expect(await railScale(page)).toBeCloseTo(0.5, 1);
          const lit = await entriesLit(page);
          expect(lit[0]).toBe(1);
          expect(lit.at(-1)).toBe(0);
          await scrollTimeline(page, -2);
          expect(await railScale(page)).toBe(1);
          expect(new Set(await entriesLit(page))).toEqual(new Set([1]));
        });
      },
    );
  }

  test("keeps a plain list of steps on a phone", async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    await scrollApproach(page, 0.5);
    const layout = await approachLayout(page);
    expect(layout.sectionHeight).toBeLessThan(PHONE.height * 2);
    expect(layout.firstLeft).toBe(0);
    expect(layout.lastRight).toBe(0);
    await expect(page.locator(".approach-progress")).toBeHidden();
    await expect(page.locator("#approach .steps")).toHaveCSS(
      "translate",
      "none",
    );
  });

  test("reduced motion keeps every section still and in place", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(DESKTOP);
    await page.goto("/");
    await expect(page.locator("html")).not.toHaveAttribute(
      "data-scroll-fallback",
    );
    await page.evaluate(() => {
      scrollTo(0, innerHeight);
    });
    await settle(page);
    expect(await nameWeight(page)).toBe(700);
    await scrollApproach(page, 0.5);
    const layout = await approachLayout(page);
    expect(layout.sectionHeight).toBeLessThan(DESKTOP.height * 2);
    expect(layout.firstLeft).toBe(0);
    expect(layout.lastRight).toBeLessThanOrEqual(0);
    await scrollTimeline(page, 0.8);
    expect(await railScale(page)).toBe(1);
    expect(new Set(await entriesLit(page))).toEqual(new Set([1]));
    expect(
      await page.evaluate(
        () =>
          document
            .getAnimations()
            .filter((animation) => animation.playState === "running").length,
      ),
    ).toBe(0);
  });

  for (const width of [320, 390, 1024, 1440]) {
    test(`fits a ${String(width)} px screen without overflow while scrolling`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const locale of LOCALES) {
        await page.goto(localizePath("/", locale));
        const checks = [
          () =>
            page.evaluate(() => {
              scrollTo(0, innerHeight);
            }),
          () => scrollApproach(page, 0.5),
          () => scrollApproach(page, 1),
          () => scrollTimeline(page, 0.2),
        ];
        for (const scroll of checks) {
          await scroll();
          await settle(page);
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth - innerWidth,
            ),
          ).toBe(0);
          // The heavier name still fits beside the page's edge.
          const { name, hero } = await page.evaluate(() => {
            const right = (selector: string) =>
              Math.max(
                ...[...document.querySelectorAll(selector)].map(
                  (element) => element.getBoundingClientRect().right,
                ),
              );
            return { name: right(".name .word"), hero: right(".hero") };
          });
          expect(name).toBeLessThanOrEqual(hero);
        }
      }
    });
  }

  for (const colorScheme of ["light", "dark"] as const) {
    test(`has no detectable accessibility violations while pinned and drawing, ${colorScheme} theme`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "no-preference" });
      await page.setViewportSize(DESKTOP);
      await page.goto("/");
      for (const [scroll, section] of [
        [() => scrollApproach(page, 0.5), "#approach"],
        [() => scrollTimeline(page, 0.2), "#experience"],
      ] as const) {
        await scroll();
        const results = await new AxeBuilder({ page })
          .include(section)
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
      }
    });
  }

  test("adds no script file to the home page", async ({ page }) => {
    // An external module script made Chrome skip the view transition into a
    // page under load; the fallback is small enough to be inlined.
    await page.goto("/");
    await expect(page.locator("script[src]")).toHaveCount(0);
  });

  test("still runs the page transition to a case and back after scrolling the sections", async ({
    page,
  }) => {
    // CPU throttling makes this check flaky when many browsers run at once;
    // the pull request reports the same navigation measured under load.
    await page.setViewportSize(DESKTOP);
    await page.addInitScript(() => {
      addEventListener("pagereveal", (event) => {
        sessionStorage.setItem(
          `reveal:${location.pathname}`,
          String(Boolean(event.viewTransition)),
        );
      });
    });
    await page.goto("/");
    test.skip(
      !(await page.evaluate(() => "onpagereveal" in window)),
      "Cross-document view transitions are not supported",
    );
    for (const fraction of [0, 0.5, 1]) await scrollApproach(page, fraction);
    await scrollTimeline(page, 0.2);

    const reveal = (path: string) =>
      page.evaluate((key) => sessionStorage.getItem(key), `reveal:${path}`);
    await page
      .locator("#skills a[href='/projects/field-operations/']")
      .first()
      .click();
    await expect(page).toHaveURL("/projects/field-operations/");
    await expect.poll(() => reveal("/projects/field-operations/")).toBe("true");
    await page.locator("a.back").click();
    await expect(page).toHaveURL("/#projects");
    await expect.poll(() => reveal("/")).toBe("true");
  });
});

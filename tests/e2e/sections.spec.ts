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

/**
 * The top of an element in the document, rounded down to a whole pixel. Layout
 * offsets round to the nearest pixel, so an element at 3036.6 px read as 3037
 * and scrolling there landed just past the start of its range. Neither element
 * measured here is transformed itself, so its box gives the exact position.
 */
const documentTop = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    const element = document.querySelector(selector);
    if (!element) throw new Error(`No ${selector}`);
    return Math.floor(element.getBoundingClientRect().top + scrollY);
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

/** How a pipeline node is drawn: queued (hollow), running (ringed), passed. */
type NodeState = "queued" | "running" | "passed";

/**
 * Where the "How I work" band is, which steps show, whether each one's window
 * has finished typing, and the state of each node of the pipeline.
 */
const approachState = (page: Page) =>
  page.evaluate(() => {
    const element = (selector: string) => {
      const found = document.querySelector(selector);
      if (!found) throw new Error(`No ${selector}`);
      return found;
    };
    const band = element("#approach .band").getBoundingClientRect();
    // A typed element is done when nothing of it is clipped, scaled or undrawn.
    const done = (typed: Element) => {
      const style = getComputedStyle(typed);
      return (
        /^(none|inset\((0(px|%)? ?)+\))$/.test(style.clipPath) &&
        ["none", "1"].includes(style.scale) &&
        ["0", "0px"].includes(style.strokeDashoffset)
      );
    };
    return {
      sectionHeight: element("#approach").getBoundingClientRect().height,
      band: {
        top: band.top,
        left: band.left,
        width: band.width,
        position: getComputedStyle(element("#approach .band")).position,
      },
      head: element("#approach .head").getBoundingClientRect().top,
      steps: [...document.querySelectorAll("#approach .step")].map((step) => {
        const style = getComputedStyle(step);
        return {
          opacity: Number(style.opacity),
          onTop: style.zIndex === "1",
          typed: [...step.querySelectorAll(".typed")].every(done),
        };
      }),
      nodes: [...document.querySelectorAll("#approach .node")].map(
        (node): NodeState => {
          // Hollow, filled with the ring's colour, or filled with the band's.
          const { backgroundColor, borderColor } = getComputedStyle(node);
          if (/\/ 0\)$|^rgba\(0, 0, 0, 0\)$/.test(backgroundColor))
            return "queued";
          return backgroundColor === borderColor ? "passed" : "running";
        },
      ),
      rail: getComputedStyle(element("#approach .rail > span")).scale,
    };
  });

/** The four quarters of the pinned range, one per step. */
const STEPS = [0, 1, 2, 3] as const;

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

          // "How I work" stays pinned from edge to edge while its four steps
          // take turns, the pipeline following them and each window typing in.
          await scrollApproach(page, 0);
          const start = await approachState(page);
          expect(start.sectionHeight).toBeGreaterThan(DESKTOP.height * 4);
          expect(Math.abs(start.band.top)).toBeLessThanOrEqual(2);
          expect(Math.abs(start.band.left)).toBeLessThanOrEqual(1);
          expect(start.band.width).toBeCloseTo(DESKTOP.width, 0);
          expect(start.steps.map(({ opacity }) => opacity)).toEqual([
            1, 0, 0, 0,
          ]);
          expect(start.rail).toBe("0 1");

          for (const step of STEPS) {
            await scrollApproach(page, (step + 0.5) / 4);
            const state = await approachState(page);
            expect(Math.abs(state.band.top)).toBeLessThanOrEqual(2);
            // Only this step shows, on top of the others.
            expect(state.steps.map(({ opacity }) => opacity)).toEqual(
              STEPS.map((other) => (other === step ? 1 : 0)),
            );
            expect(state.steps[step]).toEqual({
              opacity: 1,
              onTop: true,
              typed: true,
            });
            expect(state.nodes).toEqual(
              STEPS.map((other): NodeState => {
                if (other < step) return "passed";
                return other === step ? "running" : "queued";
              }),
            );
          }

          await scrollApproach(page, 1);
          const end = await approachState(page);
          expect(Math.abs(end.band.top)).toBeLessThanOrEqual(2);
          expect(end.steps.map(({ opacity }) => opacity)).toEqual([0, 0, 0, 1]);
          expect(end.steps[3]?.typed).toBe(true);
          expect(Number(end.rail.split(" ")[0])).toBeCloseTo(1, 2);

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

  test("keeps a list of steps on a phone, the pipeline held at the top of the band", async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto("/");
    await scrollApproach(page, 0.5);
    const state = await approachState(page);
    expect(state.band.position).not.toBe("sticky");
    expect(state.band.top).toBeLessThan(0);
    expect(Math.abs(state.band.left)).toBeLessThanOrEqual(1);
    expect(state.band.width).toBeCloseTo(PHONE.width, 0);
    expect(state.steps.every(({ opacity }) => opacity === 1)).toBe(true);
    if (await page.evaluate(() => CSS.supports("animation-timeline: view()")))
      expect(Math.abs(state.head)).toBeLessThanOrEqual(1);
    // Each window has typed every line by the time it reaches the upper part
    // of the screen.
    for (const step of STEPS) {
      await page.evaluate((step) => {
        const window = document.querySelectorAll("#approach .window")[step];
        if (!window) throw new Error(`No window ${String(step)}`);
        scrollBy(0, window.getBoundingClientRect().bottom - innerHeight * 0.4);
      }, step);
      await settle(page);
      expect((await approachState(page)).steps[step]?.typed).toBe(true);
    }
    // The diff drops its indent, so the removed line fits on one line.
    await expect(page.locator("#approach .indent").first()).toBeHidden();
    const removed = page.locator("#approach .del");
    const { height, lineHeight } = await removed.evaluate((line) => ({
      height: line.getBoundingClientRect().height,
      lineHeight: parseFloat(getComputedStyle(line).lineHeight),
    }));
    expect(height).toBeLessThan(lineHeight * 1.5);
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
    const approach = await approachState(page);
    expect(approach.band.position).not.toBe("sticky");
    expect(approach.steps).toEqual(
      STEPS.map(() => ({ opacity: 1, onTop: false, typed: true })),
    );
    await expect(page.locator("#approach .typed").first()).toHaveCSS(
      "clip-path",
      "none",
    );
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
        ...[0.12, 0.37, 0.62, 0.87].map(
          (fraction) =>
            [() => scrollApproach(page, fraction), "#approach"] as const,
        ),
        [() => scrollTimeline(page, 0.2), "#experience"] as const,
      ]) {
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

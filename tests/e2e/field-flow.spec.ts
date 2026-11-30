import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { flowLabels } from "../../src/data/diagram-labels.ts";
import { LOCALES, localizePath } from "../../src/i18n/locales.ts";
import { useTranslations } from "../../src/i18n/ui.ts";

const PATH = "/projects/field-operations/";
const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 844 };

/** The five fifths of the pinned range, one per step. */
const STEPS = [0, 1, 2, 3, 4] as const;

/** Waits two frames, so scroll-driven animations take the new position. */
const settle = (page: Page) =>
  page.evaluate(
    () =>
      new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      ),
  );

/** Scrolls to a fraction, from 0 to 1, of the time the flow is pinned. */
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
    scrollTo(0, top + Math.max(0, track.offsetHeight - innerHeight) * fraction);
  }, fraction);
  await settle(page);
};

/** How a pipeline node is drawn: queued (hollow), running (ringed), passed. */
type NodeState = "queued" | "running" | "passed";

/**
 * Where the band is, which steps show, whether each window has played its
 * moment, and the state of each node of the pipeline.
 */
const flowState = (page: Page) =>
  page.evaluate(() => {
    const element = (selector: string) => {
      const found = document.querySelector(selector);
      if (!found) throw new Error(`No ${selector}`);
      return found;
    };
    const numbers = (value: string) => {
      const found = (value.match(/-?[\d.]+/g) ?? []).map(Number);
      return [found[0] ?? 0, found[1] ?? 0];
    };
    const band = element(".field-flow .band").getBoundingClientRect();
    const steps = [...document.querySelectorAll("#diagram .step")];
    return {
      trackHeight: element(".field-flow").getBoundingClientRect().height,
      band: {
        top: band.top,
        left: band.left,
        width: band.width,
        position: getComputedStyle(element(".field-flow .band")).position,
      },
      pipeline: element("#diagram .pipeline").getBoundingClientRect().top,
      steps: steps.map((step, index) => {
        const style = getComputedStyle(step);
        const window = step.querySelector(".window");
        if (!window) throw new Error(`No window in step ${String(index)}`);
        const carrier = getComputedStyle(
          window.querySelector(".carrier") ?? window,
        );
        // A scale of 1 may be written as none.
        const scale = (selector: string) =>
          [...window.querySelectorAll(selector)].map((part) =>
            getComputedStyle(part).scale.replace("none", "1"),
          );
        const lift = window.querySelector(".station.current .lift");
        // Every part of the moment has reached its end (by 45% of the step).
        const played = [...window.querySelectorAll("[data-scroll]")]
          .flatMap((part) => part.getAnimations())
          .every(
            (animation) =>
              (animation.effect?.getComputedTiming().progress ?? 1) >= 0.45,
          );
        return {
          opacity: Number(style.opacity),
          onTop: style.zIndex === "1",
          moment: {
            // The report stands at this step's station, or has become the
            // documents in the last one.
            atStation:
              JSON.stringify(numbers(carrier.translate)) ===
              JSON.stringify(numbers(carrier.getPropertyValue("--to"))),
            report: scale(".report")[0],
            sheets: scale(".sheet"),
            lifted: lift ? getComputedStyle(lift).transform !== "none" : false,
            played,
          },
        };
      }),
      nodes: [...document.querySelectorAll("#diagram .node")].map(
        (node): NodeState => {
          // Hollow, filled with the ring's colour, or filled with the band's.
          const { backgroundColor, borderColor } = getComputedStyle(node);
          if (/\/ 0\)$|^rgba\(0, 0, 0, 0\)$/.test(backgroundColor))
            return "queued";
          return backgroundColor === borderColor ? "passed" : "running";
        },
      ),
      rail: getComputedStyle(element("#diagram .rail > span")).scale,
    };
  });

/** Step `step`'s window once its moment has played. */
const playedMoment = (step: number) => ({
  atStation: true,
  report: step === 4 ? "0" : "1",
  sheets: step === 4 ? ["1", "1", "1"] : ["0", "0", "0"],
  lifted: true,
  played: true,
});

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

/**
 * Loads the page as a browser without scroll-driven animations: the
 * stylesheet's `@supports (animation-timeline: view())` blocks no longer
 * apply, and with `script` CSS.supports() answers no as well, so motion.ts
 * takes over.
 */
async function withoutScrollTimelines(page: Page, script: boolean) {
  if (script)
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
      await expect(list.locator(":scope > li .step-text > strong")).toHaveText([
        ...steps.map(({ title }) => title),
        outputs,
      ]);
      // Each step's window repeats it with shapes only, out of the reading
      // order.
      const windows = list.locator(":scope > li > .window");
      await expect(windows).toHaveCount(5);
      for (const window of await windows.all()) {
        await expect(window).toHaveAttribute("aria-hidden", "true");
        await expect(window.locator(".station")).toHaveCount(5);
      }
      await expect(figure.locator(".pipeline")).toHaveAttribute(
        "aria-hidden",
        "true",
      );
      await expect(figure.locator("img, svg, canvas")).toHaveCount(0);
    });
  }

  for (const mode of ["native", "fallback"] as const) {
    test(`pins the band while the steps take turns, ${mode === "native" ? "with CSS alone" : "with motion.ts"}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.setViewportSize(DESKTOP);
      if (mode === "fallback") await withoutScrollTimelines(page, true);
      await page.goto(PATH);
      const root = page.locator("html");
      if (mode === "native") {
        test.skip(
          !(await page.evaluate(() =>
            CSS.supports("animation-timeline: view()"),
          )),
          "Scroll-driven animations are not supported",
        );
        await expect(root).not.toHaveAttribute("data-scroll-fallback");
      } else await expect(root).toHaveAttribute("data-scroll-fallback");

      // The band spans the viewport and stays pinned for about a screen a
      // step.
      await scrollFlow(page, 0);
      const start = await flowState(page);
      expect(start.trackHeight).toBeGreaterThan(DESKTOP.height * 4.5);
      expect(start.band.position).toBe("sticky");
      expect(Math.abs(start.band.top)).toBeLessThanOrEqual(2);
      expect(Math.abs(start.band.left)).toBeLessThanOrEqual(1);
      expect(start.band.width).toBeCloseTo(DESKTOP.width, 0);
      expect(start.steps.map(({ opacity }) => opacity)).toEqual([
        1, 0, 0, 0, 0,
      ]);
      expect(Number(start.rail.split(" ")[0])).toBeCloseTo(0, 2);

      for (const step of STEPS) {
        await scrollFlow(page, step / 5 + 0.1);
        const state = await flowState(page);
        expect(Math.abs(state.band.top)).toBeLessThanOrEqual(2);
        // Only this step shows, on top of the others, its moment played.
        expect(state.steps.map(({ opacity }) => opacity)).toEqual(
          STEPS.map((other) => (other === step ? 1 : 0)),
        );
        expect(state.steps[step]).toEqual({
          opacity: 1,
          onTop: true,
          moment: playedMoment(step),
        });
        expect(state.nodes).toEqual(
          STEPS.map((other): NodeState => {
            if (other < step) return "passed";
            return other === step ? "running" : "queued";
          }),
        );
      }

      await scrollFlow(page, 1);
      const end = await flowState(page);
      expect(Math.abs(end.band.top)).toBeLessThanOrEqual(2);
      expect(end.steps.map(({ opacity }) => opacity)).toEqual([0, 0, 0, 0, 1]);
      expect(end.steps[4]?.moment).toEqual(playedMoment(4));
      expect(Number(end.rail.split(" ")[0])).toBeCloseTo(1, 2);
    });
  }

  for (const locale of LOCALES) {
    test(`shows each pinned step whole on screen, in ${locale}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      for (const viewport of [
        { width: 1024, height: 768 },
        { width: 1280, height: 720 },
        { width: 1440, height: 900 },
      ]) {
        await page.setViewportSize(viewport);
        await page.goto(localizePath(PATH, locale));
        for (const step of STEPS) {
          await scrollFlow(page, step / 5 + 0.1);
          const boxes = await page.locator("#diagram").evaluate(
            (figure, step) =>
              [
                figure.querySelector("figcaption"),
                figure.querySelector(".pipeline"),
                ...(figure.querySelectorAll(".step")[step]?.children ?? []),
              ].map((element) => {
                if (!element) throw new Error("Missing part");
                const { top, bottom, left, right } =
                  element.getBoundingClientRect();
                return { top, bottom, left, right };
              }),
            step,
          );
          for (const box of boxes) {
            expect(box.top).toBeGreaterThanOrEqual(0);
            expect(box.bottom).toBeLessThanOrEqual(viewport.height);
            expect(box.left).toBeGreaterThanOrEqual(0);
            expect(box.right).toBeLessThanOrEqual(viewport.width);
          }
        }
      }
    });
  }

  test("keeps a list of steps on a phone, the pipeline held at the top of the band", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize(PHONE);
    await page.goto(PATH);
    await scrollFlow(page, 0.5);
    const state = await flowState(page);
    expect(state.band.position).not.toBe("sticky");
    expect(state.band.top).toBeLessThan(0);
    expect(Math.abs(state.band.left)).toBeLessThanOrEqual(1);
    expect(state.band.width).toBeCloseTo(PHONE.width, 0);
    expect(state.steps.every(({ opacity }) => opacity === 1)).toBe(true);
    const native = await page.evaluate(() =>
      CSS.supports("animation-timeline: view()"),
    );
    if (native) expect(Math.abs(state.pipeline)).toBeLessThanOrEqual(1);
    // Each window has played its moment by the time it reaches the upper part
    // of the screen, and the pipeline has reached its step.
    for (const step of STEPS) {
      await page.evaluate((step) => {
        const window = document.querySelectorAll("#diagram .window")[step];
        if (!window) throw new Error(`No window ${String(step)}`);
        scrollBy(0, window.getBoundingClientRect().bottom - innerHeight * 0.4);
      }, step);
      await settle(page);
      const { steps, nodes } = await flowState(page);
      expect(steps[step]?.moment).toEqual(playedMoment(step));
      if (native) expect(nodes[step]).not.toBe("queued");
    }
  });

  for (const mode of ["reduce", "unsupported"] as const) {
    test(`shows every step and its moment still: ${mode}`, async ({ page }) => {
      await page.emulateMedia({
        reducedMotion: mode === "reduce" ? "reduce" : "no-preference",
      });
      await page.setViewportSize(DESKTOP);
      // CSS.supports() still answers yes, so motion.ts stays out of it.
      if (mode === "unsupported") await withoutScrollTimelines(page, false);
      await page.goto(PATH);
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-scroll-fallback",
      );
      await scrollFlow(page, 0.5);
      const state = await flowState(page);
      expect(state.band.position).not.toBe("sticky");
      // No pinned scroll: the track is only as tall as the band.
      expect(
        await page
          .locator(".field-flow")
          .evaluate(
            (element) =>
              element.getBoundingClientRect().height -
              (element.firstElementChild?.getBoundingClientRect().height ?? 0),
          ),
      ).toBeCloseTo(0);
      expect(state.steps).toEqual(
        STEPS.map((step) => ({
          opacity: 1,
          onTop: false,
          moment: playedMoment(step),
        })),
      );
      expect(await figureAnimations(page)).toBe(0);
      const figure = page.locator("#diagram");
      await expect(figure.locator(".steps > li")).toHaveCount(5);
      await figure.locator(".steps > li").last().scrollIntoViewIfNeeded();
      await expect(figure.locator(".steps > li").last()).toBeInViewport();
    });
  }

  for (const width of [320, 390, 1024, 1440]) {
    test(`fits a ${String(width)} px screen without overflow`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await page.setViewportSize({ width, height: 900 });
      for (const locale of LOCALES) {
        await page.goto(localizePath(PATH, locale));
        for (const fraction of [0.1, 0.5, 0.9]) {
          await scrollFlow(page, fraction);
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth - innerWidth,
            ),
          ).toBe(0);
          // A scene clips anything wider than itself, so its numbers and
          // labels must fit inside it, not merely be cut off; the step's text
          // must fit its column.
          const { scenes, texts } = await page
            .locator("#diagram")
            .evaluate((figure) => {
              const box = (element: Element) => {
                const { left, right, top, bottom } =
                  element.getBoundingClientRect();
                return { left, right, top, bottom };
              };
              return {
                scenes: [...figure.querySelectorAll(".scene")].map((scene) => ({
                  scene: box(scene),
                  parts: [
                    ...scene.querySelectorAll(
                      ".badge, .zone-label, .current .sheet",
                    ),
                  ].map(box),
                })),
                texts: [...figure.querySelectorAll(".step-text")].map(
                  (text) => ({
                    width: text.clientWidth,
                    content: text.scrollWidth,
                  }),
                ),
              };
            });
          expect(scenes).toHaveLength(5);
          for (const { scene, parts } of scenes) {
            expect(parts.length).toBeGreaterThanOrEqual(7);
            for (const part of parts) {
              expect(part.left).toBeGreaterThanOrEqual(scene.left);
              expect(part.right).toBeLessThanOrEqual(scene.right);
              expect(part.top).toBeGreaterThanOrEqual(scene.top);
              expect(part.bottom).toBeLessThanOrEqual(scene.bottom);
            }
          }
          for (const { width, content } of texts)
            expect(content).toBeLessThanOrEqual(width);
        }
      }
    });
  }

  test("adds no script file to the page", async ({ page }) => {
    // An external module script on the page made Chrome skip the view
    // transition into it under load; the fallback is small enough to be
    // inlined.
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
    await expect(page.locator("#diagram .steps > li").first()).toBeInViewport();
  });

  for (const colorScheme of ["light", "dark"] as const) {
    test(`has no detectable accessibility violations at each step, ${colorScheme} theme`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "no-preference" });
      await page.setViewportSize(DESKTOP);
      await page.goto(PATH);
      for (const step of STEPS) {
        await scrollFlow(page, step / 5 + 0.1);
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
      }
    });
  }
});

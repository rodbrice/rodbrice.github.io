import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import { LOCALES, localizePath } from "../../src/i18n/locales.ts";
import { useTranslations } from "../../src/i18n/ui.ts";

/** The play state of every animation in the opening scene. */
const sceneAnimations = (page: Page) =>
  page.evaluate(() => {
    const scene = document.querySelector(".app-flow");
    return document
      .getAnimations()
      .filter(
        (animation) =>
          animation.effect instanceof KeyframeEffect &&
          animation.effect.target instanceof Element &&
          scene?.contains(animation.effect.target),
      )
      .map((animation) => animation.playState);
  });

test.describe("opening", () => {
  for (const locale of LOCALES) {
    const t = useTranslations(locale);

    test(`says what I build above the lead, beside the app's flow, in ${locale}`, async ({
      page,
    }) => {
      await page.goto(localizePath("/", locale));
      const hero = page.locator("section.hero");
      await expect(
        hero.getByText(t("home.role"), { exact: true }),
      ).toBeVisible();
      const pitch = hero.getByText(t("home.pitch"), { exact: true });
      const lead = hero.getByText(t("home.lead"), { exact: true });
      await expect(pitch).toBeVisible();
      await expect(lead).toBeVisible();
      // The new sentence comes first; the lead stays below it.
      const pitchBox = await pitch.boundingBox();
      const leadBox = await lead.boundingBox();
      expect(pitchBox?.y).toBeLessThan(leadBox?.y ?? 0);

      const scene = hero.getByRole("figure", { name: t("scene.title") });
      await expect(scene).toContainText(t("scene.caption"));
      await expect(scene).toContainText(t("project.synthetic"));
      await expect(scene.locator("[data-tilt]")).toHaveAttribute(
        "aria-hidden",
        "true",
      );
    });
  }

  test("states the approved sentence word for word", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".pitch")).toHaveText(
      "I build business web apps: offline tablet workflows, APIs and PostgreSQL data, and the PDF and Excel documents that come out of them.",
    );
    await expect(page.locator(".app-flow figcaption")).toContainText(
      "Generic shapes, not the real screens.",
    );
  });

  test("pauses and resumes every looping animation from one button", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const pause = page.getByRole("button", { name: "Pause animation" });
    await expect(pause).toBeVisible();
    await expect(pause).toHaveAttribute("aria-pressed", "false");
    const running = await sceneAnimations(page);
    expect(running.length).toBeGreaterThan(0);
    expect(new Set(running)).toEqual(new Set(["running"]));

    await pause.focus();
    await page.keyboard.press("Space");
    await expect(pause).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
    await expect
      .poll(async () => new Set(await sceneAnimations(page)))
      .toEqual(new Set(["paused"]));

    await pause.click();
    await expect(pause).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator("html")).not.toHaveAttribute("data-motion");
    await expect
      .poll(async () => new Set(await sceneAnimations(page)))
      .toEqual(new Set(["running"]));
  });

  test("keeps the scene still with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    expect(await sceneAnimations(page)).toEqual([]);
    expect(
      await page.evaluate(() =>
        document
          .getAnimations()
          .filter(
            (animation) =>
              animation.effect instanceof KeyframeEffect &&
              animation.effect.target instanceof Element &&
              animation.effect.target.closest("h1"),
          ),
      ),
    ).toEqual([]);
    await expect(page.locator(".app-flow .report")).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Pause animation" }),
    ).toBeHidden();
    // The opening's scene, not the windows of "How I work" further down.
    await expect(
      page.getByRole("figure", { name: useTranslations("en")("scene.title") }),
    ).toContainText("Generic shapes, not the real screens.");
  });

  for (const width of [320, 390, 1024, 1440]) {
    test(`fits a ${String(width)} px screen without overflow`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const locale of LOCALES) {
        await page.goto(localizePath("/", locale));
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth - innerWidth,
          ),
        ).toBe(0);
        // The opening clips anything wider than itself, so the labels, the
        // name and the button must fit inside it, not merely be cut off.
        const { hero, boxes } = await page
          .locator("section.hero")
          .evaluate((section) => ({
            hero: section.getBoundingClientRect().toJSON() as DOMRect,
            boxes: [
              ...section.querySelectorAll(".tag, .letters, .pitch, .pause"),
            ]
              .map((element) => element.getBoundingClientRect())
              .filter((box) => box.width > 0)
              .map(({ left, right }) => ({ left, right })),
          }));
        expect(boxes.length).toBeGreaterThan(0);
        for (const box of boxes) {
          expect(box.left).toBeGreaterThanOrEqual(Math.max(0, hero.left));
          expect(box.right).toBeLessThanOrEqual(Math.min(width, hero.right));
        }
      }
    });
  }

  for (const colorScheme of ["light", "dark"] as const) {
    test(`has no detectable accessibility violations while paused, ${colorScheme} theme`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      await page.getByRole("button", { name: "Pause animation" }).click();
      const results = await new AxeBuilder({ page })
        .include("section.hero")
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
});

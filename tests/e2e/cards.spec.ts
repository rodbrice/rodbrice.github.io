import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import type { Locale } from "../../src/i18n/locales.ts";
import { LOCALES, localizePath } from "../../src/i18n/locales.ts";
import { useTranslations } from "../../src/i18n/ui.ts";
import { describeFlow } from "../../src/lib/projects.ts";

/** Each featured app's flow, in display order, in the words its case publishes. */
const FLOWS: Record<Locale, string[][]> = {
  en: [
    ["Tablet · offline", "Sync", "Office review", "PDF · Excel"],
    ["Draft", "Issued", "Paid", "A4 PDF + QR-bill"],
    ["Meter reading", "Energy amount", "Monthly charge"],
    ["terraform show -json", "Rules R1–R5", "Report", "Exit status"],
  ],
  pt: [
    [
      "Tablet · offline",
      "Sincronização",
      "Revisão no escritório",
      "PDF · Excel",
    ],
    ["Rascunho", "Emitida", "Paga", "PDF A4 + QR-bill"],
    ["Leitura de medidor", "Valor de energia", "Cobrança mensal"],
    ["terraform show -json", "Regras R1–R5", "Relatório", "Código de saída"],
  ],
  fr: [
    [
      "Tablette · hors ligne",
      "Synchronisation",
      "Contrôle au bureau",
      "PDF · Excel",
    ],
    ["Brouillon", "Émise", "Payée", "PDF A4 + QR-facture"],
    ["Relevé de compteur", "Montant d’énergie", "Charge mensuelle"],
    ["terraform show -json", "Règles R1–R5", "Rapport", "Code de sortie"],
  ],
};

/** The play state of every animation in the cards' mini-flows. */
const flowAnimations = (page: Page) =>
  page.evaluate(() =>
    document
      .getAnimations()
      .filter(
        (animation) =>
          animation.effect instanceof KeyframeEffect &&
          animation.effect.target instanceof Element &&
          animation.effect.target.closest(".mini-flow"),
      )
      .map((animation) => animation.playState),
  );

test.describe("app cards", () => {
  for (const locale of LOCALES) {
    const t = useTranslations(locale);

    test(`show each app's flow as one image, read as a sentence, in ${locale}`, async ({
      page,
    }) => {
      await page.goto(localizePath("/", locale));
      const cards = page
        .getByRole("region", { name: t("projects.featured") })
        .locator("article.card");
      await expect(cards).toHaveCount(FLOWS[locale].length);
      for (const [index, steps] of FLOWS[locale].entries()) {
        const flow = cards.nth(index).getByRole("img");
        await expect(flow).toHaveCount(1);
        await expect(flow).toHaveAccessibleName(
          describeFlow(steps, {
            label: t("card.flow"),
            then: t("card.then"),
          }),
        );
        await expect(flow.locator(".step")).toHaveText(steps);
      }
      // The other projects stay plain rows, without a flow.
      await expect(
        page
          .getByRole("region", { name: t("projects.other") })
          .locator(".mini-flow"),
      ).toHaveCount(0);
    });
  }

  test("light each step in turn and pause with the opening", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const steps = FLOWS.en.flat().length;
    await expect
      .poll(async () => (await flowAnimations(page)).length)
      .toBe(steps);
    expect(new Set(await flowAnimations(page))).toEqual(new Set(["running"]));
    // The steps of one flow start one stagger apart.
    const delays = await page
      .locator(".mini-flow")
      .first()
      .locator(".step")
      .evaluateAll((elements) =>
        elements.map((element) => getComputedStyle(element).animationDelay),
      );
    expect(delays).toEqual(["0s", "1.2s", "2.4s", "3.6s"]);

    const pause = page.getByRole("button", { name: "Pause animation" });
    await pause.click();
    await expect
      .poll(async () => new Set(await flowAnimations(page)))
      .toEqual(new Set(["paused"]));
    await pause.click();
    await expect
      .poll(async () => new Set(await flowAnimations(page)))
      .toEqual(new Set(["running"]));
  });

  test("stay still with reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator(".mini-flow")).toHaveCount(4);
    expect(await flowAnimations(page)).toEqual([]);
  });

  for (const width of [320, 390]) {
    test(`fit a ${String(width)} px screen in every language`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const locale of LOCALES) {
        await page.goto(localizePath("/", locale));
        const overflow = await page.locator(".mini-flow").evaluateAll((flows) =>
          flows.flatMap((flow) => {
            const box = flow.getBoundingClientRect();
            return [...flow.querySelectorAll(".step, .arrow")]
              .map((element) => element.getBoundingClientRect())
              .filter((step) => step.left < box.left || step.right > box.right);
          }),
        );
        expect(overflow).toEqual([]);
      }
    });
  }

  for (const colorScheme of ["light", "dark"] as const) {
    test(`have no detectable accessibility violations while paused, ${colorScheme} theme`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto("/");
      await page.getByRole("button", { name: "Pause animation" }).click();
      const results = await new AxeBuilder({ page })
        .include(".project-list")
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

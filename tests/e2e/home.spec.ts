import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { approachWindows, BUILD } from "../../src/data/approach.ts";
import {
  AI_ASSISTED_DEVELOPMENT,
  SKILLS,
  TIMELINE,
} from "../../src/data/experience.ts";
import { PROFILES, SITE_SOURCE } from "../../src/data/profile.ts";
import { LOCALES, localizePath } from "../../src/i18n/locales.ts";
import { useTranslations } from "../../src/i18n/ui.ts";

const WCAG_TAGS = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
  "best-practice",
];

test.describe("home page", () => {
  test("shows the name as the main heading, with the role", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveTitle("Roduit Brice · Full Stack Developer");
    // The letters are drawn one by one for the eye; the name reads whole.
    const name = page.getByRole("heading", { level: 1 });
    await expect(name).toHaveAccessibleName("Roduit Brice");
    await expect(name.locator("[aria-hidden='true']")).toHaveText(
      /^Roduit\s*Brice$/,
    );
    await expect(
      page.getByText("Full Stack Developer | C#/.NET · React · TypeScript"),
    ).toBeVisible();
    await expect(
      page.locator("section.hero").getByRole("link", { name: "Contact" }),
    ).toHaveAttribute("href", "#contact");
  });

  test("leads the projects with the four apps, without simulations", async ({
    page,
  }) => {
    await page.goto("/");
    const projects = page.getByRole("region", { name: "Selected projects" });
    await expect(
      projects
        .getByRole("region", { name: "Featured work" })
        .getByRole("heading", { level: 4 }),
    ).toHaveText([
      "Industrial Field Operations Management System",
      "Facture QR — Swiss QR-bill invoicing",
      "Property management application",
      "plan-review — Terraform change risk review",
    ]);
    await expect(projects.locator("figure, canvas, input")).toHaveCount(0);
  });

  test("links to the public profiles", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "LinkedIn profile" }),
    ).toHaveAttribute("href", PROFILES.linkedin);
    await expect(
      page.getByRole("link", { name: "Code on GitHub" }),
    ).toHaveAttribute("href", PROFILES.github);
  });

  test("has an about section reachable by its anchor", async ({ page }) => {
    await page.goto("/#about");
    const about = page.getByRole("region", { name: "About" });
    await expect(about).toBeInViewport();
    await expect(about).toContainText("based in Switzerland");
    await expect(about).toContainText("work autonomously");
    await expect(
      about.getByRole("link", { name: "Source code of this site" }),
    ).toHaveAttribute("href", SITE_SOURCE);
  });

  test("shows the owner's timeline word for word in French", async ({
    page,
  }) => {
    await page.goto("/fr/#experience");
    const timeline = page.getByRole("region", { name: "Parcours" });
    await expect(timeline).toBeInViewport();
    const entries = await timeline
      .getByRole("listitem")
      .evaluateAll((items) =>
        items.map((item) =>
          (item as HTMLElement).innerText.replace(/\s+/g, " ").trim(),
        ),
      );
    expect(entries).toEqual([
      "2026–Aujourd’hui Développeur logiciel indépendant Suisse / Europe Missions privées en développement backend et full stack. Travail sur des applications métier avec C#/.NET, ASP.NET Core, React, TypeScript, PostgreSQL, tests automatisés, Docker et CI/CD.",
      "2023–2025 Développeur logiciel freelance Brésil Réalisation de solutions backend et full stack pour différents clients. Analyse des besoins, conception technique, bases de données relationnelles, API REST, logique métier, interfaces web, tests et livraisons itératives. Notamment l’adaptation du frontend d’une application web d’assurance santé en React et TypeScript.",
      "2022 Web Development Le Wagon, Lausanne Programme intensif de 10 semaines en développement web.",
      "Formation en cours Bachelor en ingénierie logicielle Instituto Infnet, Brésil Diplôme prévu en 2029.",
    ]);
  });

  for (const locale of LOCALES) {
    const t = useTranslations(locale);

    test(`has a numbered section index in ${locale}`, async ({ page }) => {
      await page.goto(localizePath("/", locale));
      const index = page.getByRole("navigation", { name: t("nav.sections") });
      const ids = [
        "projects",
        "approach",
        "about",
        "experience",
        "skills",
        "contact",
      ] as const;
      await expect(index.getByRole("link")).toHaveCount(ids.length);
      for (const [position, id] of ids.entries()) {
        await expect(
          index.getByRole("link", { name: t(`${id}.title`), exact: true }),
        ).toHaveAttribute("href", `#${id}`);
        const heading = page.locator(`#${id}-title`);
        await expect(heading.locator(".section-number")).toHaveText(
          `0${String(position + 1)}`,
        );
        await expect(heading).toHaveAccessibleName(t(`${id}.title`));
      }
    });

    test(`shows the timeline, technologies and contact in ${locale}`, async ({
      page,
    }) => {
      await page.goto(localizePath("/", locale));

      const timeline = page.getByRole("region", {
        name: t("experience.title"),
      });
      await expect(timeline.getByRole("heading", { level: 3 })).toHaveText(
        TIMELINE.map(({ title }) => title[locale]),
      );

      const skills = page.getByRole("region", { name: t("skills.title") });
      for (const { label, skills: names } of SKILLS) {
        await expect(
          skills
            .getByRole("list", { name: label[locale] })
            .getByRole("listitem"),
        ).toHaveText(names.map((name) => name[locale]));
      }

      const contact = page.getByRole("region", { name: t("contact.title") });
      await expect(
        contact.getByRole("link", { name: "LinkedIn" }),
      ).toHaveAttribute("href", PROFILES.linkedin);
      await expect(
        contact.getByRole("link", { name: "GitHub" }),
      ).toHaveAttribute("href", PROFILES.github);
      await expect(contact.getByRole("link")).toHaveCount(2);
    });
  }

  for (const locale of LOCALES) {
    const t = useTranslations(locale);

    test(`explains how I work in four steps in ${locale}`, async ({ page }) => {
      await page.goto(localizePath("/", locale));
      const approach = page.getByRole("region", { name: t("approach.title") });
      const steps = ["understand", "prototype", "build", "review"] as const;
      await expect(approach.getByRole("listitem")).toHaveCount(steps.length);
      await expect(approach.getByRole("heading", { level: 3 })).toHaveText(
        steps.map((step) => t(`approach.${step}.title`)),
      );
      await expect(approach.locator(".step-body")).toHaveText(
        steps.map((step) => t(`approach.${step}.body`)),
      );
    });

    test(`shows the work behind each step in ${locale}`, async ({ page }) => {
      await page.goto(localizePath("/", locale));
      const approach = page.getByRole("region", { name: t("approach.title") });
      await expect(approach.getByRole("figure")).toHaveCount(4);
      // The change and its test run come from the public facture-qr
      // repository, untranslated.
      await expect(approach).toContainText(BUILD.test);
      await expect(approach.locator(".del")).toHaveCount(1);
      await expect(approach.locator(".del")).toContainText(BUILD.removed);
      await expect(approach.locator(".add")).toHaveCount(1);
      await expect(approach.locator(".add")).toContainText(BUILD.added);
      await expect(approach.locator(".result")).toHaveText(
        BUILD.results.map(
          ({ suite, passed }) => `${suite}${String(passed)} passed`,
        ),
      );
      // Every window text comes from the data module, in this language.
      const windows = approachWindows(locale);
      await expect(approach.locator(".bar .source")).toHaveText([
        windows.understand.source,
        windows.prototype.source,
        windows.build.source,
        windows.review.source,
      ]);
      await expect(approach.locator(".row b")).toHaveText(
        windows.review.rows.map(({ label }) => label),
      );
    });

    test(`links every skill group to the projects that show it in ${locale}`, async ({
      page,
      request,
    }) => {
      await page.goto(localizePath("/", locale));
      const groups = page
        .getByRole("region", { name: t("skills.title") })
        .locator(".skill-groups > li");
      await expect(groups).toHaveCount(SKILLS.length);
      for (const [index, { projects }] of SKILLS.entries()) {
        const links = groups.nth(index).locator(".used-in a");
        await expect(links).toHaveCount(projects.length);
        const hrefs = await links.evaluateAll((all) =>
          all.map((link) => link.getAttribute("href") ?? ""),
        );
        for (const [position, slug] of projects.entries()) {
          const href = hrefs[position] ?? "";
          if (href.includes("#")) {
            // A project without a case study: its card on this page.
            expect(href).toBe(`${localizePath("/", locale)}#project-${slug}`);
            await expect(page.locator(`#project-${slug}`)).toHaveCount(1);
          } else {
            expect(href).toBe(localizePath(`/projects/${slug}/`, locale));
            expect((await request.get(href)).status()).toBe(200);
          }
        }
      }
      const python = groups.filter({
        has: page.getByRole("listitem").filter({ hasText: /^Python$/ }),
      });
      await expect(python.locator(".used-in a").first()).toHaveAttribute(
        "href",
        localizePath("/projects/plan-review/", locale),
      );
    });

    test(`names no AI vendor or product in ${locale}`, async ({ page }) => {
      await page.goto(localizePath("/", locale));
      const text = await page.locator("body").innerText();
      const data = await page
        .locator('script[type="application/ld+json"]')
        .textContent();
      for (const source of [text, data ?? ""]) {
        expect(source).not.toMatch(
          /claude|anthropic|openai|chatgpt|copilot|codex|cursor|gemini/i,
        );
      }
      expect(JSON.parse(data ?? "")).toMatchObject({
        knowsAbout: expect.arrayContaining([AI_ASSISTED_DEVELOPMENT[locale]]),
      });
    });
  }

  test("describes its author as structured data", async ({ page }) => {
    await page.goto("/fr/");
    const json = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(json ?? "")).toMatchObject({
      "@type": "Person",
      name: "Roduit Brice",
      url: "https://rodbrice.github.io/fr/",
      jobTitle: "Développeur full stack",
      sameAs: [PROFILES.github, PROFILES.linkedin],
    });
  });

  test("loads without console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });

  for (const locale of LOCALES) {
    for (const colorScheme of ["light", "dark"] as const) {
      test(`has no detectable accessibility violations in ${locale}, ${colorScheme} theme`, async ({
        page,
      }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(localizePath("/", locale));
        const results = await new AxeBuilder({ page })
          .withTags(WCAG_TAGS)
          .analyze();
        expect(results.violations).toEqual([]);
      });
    }
  }
});

test.describe("not found page", () => {
  test("explains the page is missing and links home", async ({ page }) => {
    const response = await page.goto("/no-such-page/");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Page not found",
    );
    await page.getByRole("link", { name: "Back to the home page" }).click();
    await expect(page).toHaveURL("/");
  });

  test("has no detectable accessibility violations", async ({ page }) => {
    await page.goto("/no-such-page/");
    const results = await new AxeBuilder({ page })
      .withTags(WCAG_TAGS)
      .analyze();
    expect(results.violations).toEqual([]);
  });
});

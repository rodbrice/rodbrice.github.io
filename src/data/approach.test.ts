import { readdirSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { LOCALES } from "../i18n/locales.ts";
import { ui } from "../i18n/ui.ts";
import { approachWindows, BUILD } from "./approach.ts";
import { SKILLS, TIMELINE } from "./experience.ts";

const PROJECTS_DIR = new URL("../content/projects/", import.meta.url);

/** Every text of the windows in one locale, except the code from facture-qr. */
function texts(locale: (typeof LOCALES)[number]): string[] {
  const { understand, prototype, build, review } = approachWindows(locale);
  return [
    ...Object.values(understand).flat(),
    ...Object.values(prototype).flat(),
    build.tab,
    build.source,
    review.tab,
    review.source,
    ...review.rows.flatMap(({ label, value }) => [label, value]),
  ];
}

/** Each window's lines, counted the way the component lays them out. */
function lineCounts(locale: (typeof LOCALES)[number]) {
  const { understand, prototype, build, review } = approachWindows(locale);
  return [
    3 + understand.decisionLines.length,
    prototype.fields.length + 2,
    6 + build.results.length,
    review.rows.length,
  ];
}

/** Everything else the site publishes, in every language, lower-cased. */
const SITE = [
  ...Object.values(ui).flatMap((dictionary) => Object.values(dictionary)),
  ...LOCALES.flatMap((locale) => {
    const dir = new URL(`${locale}/`, PROJECTS_DIR);
    return readdirSync(dir).map((file) =>
      readFileSync(new URL(file, dir), "utf8"),
    );
  }),
  ...TIMELINE.flatMap(({ period, title, place, description }) =>
    [period, title, place, description].flatMap((text) => Object.values(text)),
  ),
  ...SKILLS.flatMap(({ label, skills }) => [
    ...Object.values(label),
    ...skills.flatMap((skill) => Object.values(skill)),
  ]),
]
  .join("\n")
  .toLowerCase();
const SITE_WORDS = new Set(SITE.split(/[^\p{L}]+/u));

/** Ordinary words the windows capitalise that the site has not used yet. */
const ORDINARY_WORDS = new Set(["crew", "situação"]);

/**
 * Whether the site already uses this word: as it is, or, for a word of five
 * letters or more, as the start of a longer one ("crew" in "crews"). A short
 * word must be found whole, so a short name cannot hide inside another word.
 */
const published = (word: string) =>
  ORDINARY_WORDS.has(word) ||
  SITE_WORDS.has(word) ||
  (word.length >= 5 && [...SITE_WORDS].some((site) => site.startsWith(word)));

describe("how I work windows", () => {
  it("has the same lines in every language", () => {
    const english = lineCounts("en");
    for (const locale of LOCALES) expect(lineCounts(locale)).toEqual(english);
  });

  it.each(LOCALES)("%s has no empty or padded texts", (locale) => {
    for (const text of texts(locale)) {
      expect(text).not.toBe("");
      expect(text).toBe(text.trim());
    }
  });

  it.each(LOCALES)(
    "%s names no one and nothing the site does not already name",
    (locale) => {
      // Every capitalised word must appear elsewhere on the site, so the
      // windows cannot introduce a client, an employer or a product name.
      const names = texts(locale)
        .flatMap((text) => text.split(/[^\p{L}]+/u))
        .filter((word) => /^\p{Lu}/u.test(word))
        .map((word) => word.toLowerCase());
      expect(names.filter((name) => !published(name))).toEqual([]);
    },
  );

  it("keeps the dated snapshot of the public repository its comment cites", () => {
    // The repository is the one the site links; the totals are those of its
    // B2 validation record of 13 November 2026 (see approach.ts).
    expect(SITE).toContain("https://github.com/rodbrice/facture-qr");
    expect(BUILD.removed).not.toBe(BUILD.added);
    expect(BUILD.results.map(({ passed }) => passed)).toEqual([170, 19, 32]);
  });
});

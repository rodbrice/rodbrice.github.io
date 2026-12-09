import { describe, expect, it } from "vitest";

import {
  describeFlow,
  parseProjectId,
  primaryAction,
  projectPath,
  projectVisibility,
  projectsFor,
  splitFeatured,
  titleTransitionName,
} from "./projects.ts";
import type { ProjectEntry, ProjectFacts } from "./projects.ts";

const facts: ProjectFacts = {
  order: 1,
  stack: ["C#", "Unity"],
  caseStudy: true,
  featured: false,
  status: "inDevelopment",
  confidential: false,
  clientWork: true,
  result: "A working prototype, not released yet.",
};

function translations(
  slug: string,
  data: Partial<ProjectFacts> = {},
): ProjectEntry[] {
  return ["en", "pt", "fr"].map((locale) => ({
    id: `${locale}/${slug}`,
    data: { ...facts, ...data },
  }));
}

describe("parseProjectId", () => {
  it("reads the locale folder and the slug", () => {
    expect(parseProjectId("fr/rot-and-resolve")).toEqual({
      locale: "fr",
      slug: "rot-and-resolve",
    });
  });

  it.each(["rot-and-resolve", "de/rot-and-resolve", "en/", "en/a/b"])(
    "rejects %s",
    (id) => {
      expect(() => parseProjectId(id)).toThrow("<locale>/<slug>.md");
    },
  );
});

describe("projectsFor", () => {
  it("returns the projects of one locale in display order", () => {
    const entries = [
      ...translations("second", { order: 2 }),
      ...translations("first", { order: 1 }),
    ];
    const projects = projectsFor(entries, "pt");
    expect(projects.map(({ id }) => id)).toEqual(["pt/first", "pt/second"]);
    expect(projects.map(({ slug }) => slug)).toEqual(["first", "second"]);
  });

  it("fails when a translation is missing", () => {
    const entries = translations("rot-and-resolve").filter(
      ({ id }) => id !== "fr/rot-and-resolve",
    );
    expect(() => projectsFor(entries, "en")).toThrow(
      '"rot-and-resolve" has no fr translation',
    );
  });

  it("fails when translations disagree on the shared facts", () => {
    const entries = translations("rot-and-resolve").map((entry) =>
      entry.id === "fr/rot-and-resolve"
        ? { ...entry, data: { ...facts, stack: ["C#"] } }
        : entry,
    );
    expect(() => projectsFor(entries, "en")).toThrow(
      '"fr/rot-and-resolve" differs from "en/rot-and-resolve"',
    );
  });

  it.each<[string, Partial<ProjectFacts>]>([
    ["status", { status: "experiment" }],
    ["featured flag", { featured: true }],
    ["visibility", { confidential: true }],
    ["kind of private work", { clientWork: false }],
    ["source", { source: "https://github.com/rodbrice/other" }],
    ["website", { website: "https://rodbrice.github.io/other/" }],
    ["number of flow steps", { flow: ["Draft", "Paid"] }],
    ["presence of a result", { result: undefined }],
  ])("fails when translations disagree on the %s", (_, change) => {
    const entries = translations("rot-and-resolve").map((entry) =>
      entry.id === "pt/rot-and-resolve"
        ? { ...entry, data: { ...facts, ...change } }
        : entry,
    );
    expect(() => projectsFor(entries, "en")).toThrow(
      '"pt/rot-and-resolve" differs from "en/rot-and-resolve"',
    );
  });

  it("accepts flows worded differently with the same number of steps", () => {
    const entries = translations("invoices", {
      featured: true,
      flow: ["Draft", "Issued", "Paid"],
    }).map((entry) =>
      entry.id === "fr/invoices"
        ? {
            ...entry,
            data: { ...entry.data, flow: ["Brouillon", "Émise", "Payée"] },
          }
        : entry,
    );
    expect(projectsFor(entries, "fr")[0]?.data.flow).toEqual([
      "Brouillon",
      "Émise",
      "Payée",
    ]);
  });

  it("fails when a featured project has no flow", () => {
    const entries = translations("plain", { featured: true });
    expect(() => projectsFor(entries, "pt")).toThrow(
      '"pt/plain" is featured but has no flow',
    );
  });

  it("fails when a case study has no result", () => {
    const entries = translations("unfinished", { result: undefined });
    expect(() => projectsFor(entries, "fr")).toThrow(
      '"fr/unfinished" has a card or a case study but no result',
    );
  });

  it("lets a plain row without a case study go without a result", () => {
    const entries = translations("small", {
      caseStudy: false,
      confidential: true,
      result: undefined,
    });
    expect(projectsFor(entries, "en")).toHaveLength(1);
  });

  it("fails when a card would have no action", () => {
    const entries = translations("lonely", { caseStudy: false });
    expect(() => projectsFor(entries, "en")).toThrow(
      '"lonely": A project needs a case study, a public source or the confidential flag',
    );
  });
});

describe("primaryAction", () => {
  it("prefers the case study", () => {
    expect(
      primaryAction({ ...facts, source: "https://github.com/rodbrice/x" }),
    ).toEqual({ kind: "caseStudy" });
  });

  it("links to the public source when there is no case study", () => {
    expect(
      primaryAction({
        ...facts,
        caseStudy: false,
        source: "https://github.com/rodbrice/x",
      }),
    ).toEqual({ kind: "source", href: "https://github.com/rodbrice/x" });
  });

  it.each([true, false])(
    "names a private project without a page, client work %s",
    (clientWork) => {
      expect(
        primaryAction({
          ...facts,
          caseStudy: false,
          confidential: true,
          clientWork,
        }),
      ).toEqual({ kind: "private", clientWork });
    },
  );

  it("refuses a card that would lead nowhere", () => {
    expect(() => primaryAction({ ...facts, caseStudy: false })).toThrow(
      "needs a case study",
    );
  });
});

describe("splitFeatured", () => {
  it("keeps the display order within each group", () => {
    const projects = [
      { slug: "a", data: { featured: true } },
      { slug: "b", data: { featured: false } },
      { slug: "c", data: { featured: true } },
      { slug: "d", data: { featured: false } },
    ];
    const { featured, other } = splitFeatured(projects);
    expect(featured.map(({ slug }) => slug)).toEqual(["a", "c"]);
    expect(other.map(({ slug }) => slug)).toEqual(["b", "d"]);
  });
});

describe("projectPath", () => {
  it("leads to the case study when there is one", () => {
    expect(projectPath("rot-and-resolve", { caseStudy: true })).toBe(
      "/projects/rot-and-resolve/",
    );
  });

  it("leads to the card on the home page otherwise", () => {
    expect(projectPath("agv-dispatch", { caseStudy: false })).toBe(
      "/#project-agv-dispatch",
    );
  });
});

describe("titleTransitionName", () => {
  it("names the title after the project", () => {
    expect(titleTransitionName("rot-and-resolve")).toBe(
      "project-title-rot-and-resolve",
    );
  });

  it.each(["", "Rot", "rot and resolve", "-rot", "rot-", "rot--resolve"])(
    "rejects %j, which is not a plain lowercase slug",
    (slug) => {
      expect(() => titleTransitionName(slug)).toThrow(/view transition/);
    },
  );
});

describe("projectVisibility", () => {
  it.each([
    [{ confidential: true, clientWork: true }, "clientProject"],
    [{ confidential: true, clientWork: false }, "privateProject"],
    [
      {
        confidential: false,
        clientWork: false,
        source: "https://github.com/rodbrice/plan-review",
      },
      "publicRepository",
    ],
    [{ confidential: false, clientWork: false }, undefined],
  ] as const)("names who can see the code of %o", (data, expected) => {
    expect(projectVisibility(data)).toBe(expected);
  });
});

describe("describeFlow", () => {
  it("names the flow, then each step in order", () => {
    expect(
      describeFlow(["Draft", "Issued", "Paid"], {
        label: "Flow:",
        then: "then",
      }),
    ).toBe("Flow: Draft, then Issued, then Paid.");
  });

  it("reads two steps as one sentence", () => {
    expect(
      describeFlow(["Relevé de compteur", "Charge mensuelle"], {
        label: "Flux\u00a0:",
        then: "puis",
      }),
    ).toBe("Flux\u00a0: Relevé de compteur, puis Charge mensuelle.");
  });
});

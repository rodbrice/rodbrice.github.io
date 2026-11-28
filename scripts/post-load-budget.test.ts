import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import {
  blockingAfter,
  CPU_SLOWDOWN,
  longestTask,
  median,
  medianOf,
  overBudget,
  POST_LOAD_BUDGET,
  RUNS,
  WATCH_AFTER_LOAD_MS,
} from "./post-load-budget.ts";

describe("post-load budget", () => {
  it("holds the approved limits and conditions", () => {
    expect(POST_LOAD_BUDGET).toEqual({
      scriptBytes: 30_720,
      blockingAfterLoadMs: 300,
      longestTaskMs: 250,
    });
    expect([CPU_SLOWDOWN, WATCH_AFTER_LOAD_MS, RUNS]).toEqual([4, 8000, 3]);
  });

  it("takes the median of odd and even counts", () => {
    expect(median([300, 10, 20])).toBe(20);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(() => median([])).toThrow();
  });

  it("counts only the blocking part of tasks that start after load", () => {
    const tasks = [
      [100, 400],
      [999, 120],
      [1000, 80],
      [2500, 50],
      [4000, 260],
    ] as const;
    expect(blockingAfter(tasks, 1000)).toBe(30 + 0 + 210);
    expect(longestTask(tasks)).toBe(400);
    expect(longestTask([])).toBe(0);
  });

  it("applies the budget to the median run, not the worst one", () => {
    const measured = medianOf([
      { scriptBytes: 2000, blockingAfterLoadMs: 0, longestTaskMs: 120 },
      { scriptBytes: 2000, blockingAfterLoadMs: 900, longestTaskMs: 600 },
      { scriptBytes: 2000, blockingAfterLoadMs: 10, longestTaskMs: 130 },
    ]);
    expect(measured).toEqual({
      scriptBytes: 2000,
      blockingAfterLoadMs: 10,
      longestTaskMs: 130,
    });
    expect(overBudget(measured)).toEqual([]);
  });

  it("names every number over its limit", () => {
    expect(
      overBudget({
        scriptBytes: 40_000,
        blockingAfterLoadMs: 300,
        longestTaskMs: 251,
      }),
    ).toEqual([
      "scriptBytes: 40000 > 30720 allowed",
      "longestTaskMs: 251 > 250 allowed",
    ]);
  });

  it("is explained in the README budget section", () => {
    const readme = readFileSync(
      new URL("../README.md", import.meta.url),
      "utf8",
    );
    const section = readme.split("## Performance budget")[1]?.split("\n## ")[0];
    expect(section).toContain("30 KB (30,720 bytes)");
    expect(section).toContain("300 ms");
    expect(section).toContain("250 ms");
    expect(section).toContain("four times slower");
  });
});

import { devices, expect, test } from "@playwright/test";
import { gzipSync } from "node:zlib";

import lighthouse from "../../lighthouserc.json" with { type: "json" };
import {
  blockingAfter,
  CPU_SLOWDOWN,
  longestTask,
  type Measurement,
  medianOf,
  overBudget,
  RUNS,
  type Task,
  WATCH_AFTER_LOAD_MS,
} from "../../scripts/post-load-budget.ts";

declare global {
  interface Window {
    longTasks: Task[];
  }
}

// What the page keeps doing once it has loaded, on a slow phone: the same
// pages as the Lighthouse budget, served gzipped from dist/.
const phone = devices["Pixel 7"];

for (const path of lighthouse.ci.collect.url) {
  test(`${path} stays within the post-load budget`, async ({ browser }) => {
    const runs: Measurement[] = [];
    for (let run = 0; run < RUNS; run++) {
      const context = await browser.newContext(phone);
      const page = await context.newPage();
      await page.addInitScript(() => {
        window.longTasks = [];
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            window.longTasks.push([entry.startTime, entry.duration]);
        }).observe({ type: "longtask", buffered: true });
      });
      const cdp = await context.newCDPSession(page);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_SLOWDOWN });

      await page.goto(path, { waitUntil: "load" });
      await page.waitForTimeout(WATCH_AFTER_LOAD_MS);

      const seen = await page.evaluate(() => {
        const [navigation] = performance.getEntriesByType(
          "navigation",
        ) as PerformanceNavigationTiming[];
        const files = performance
          .getEntriesByType("resource")
          .filter(
            (entry) =>
              (entry as PerformanceResourceTiming).initiatorType === "script" ||
              new URL(entry.name).pathname.endsWith(".js"),
          ) as PerformanceResourceTiming[];
        return {
          observed:
            PerformanceObserver.supportedEntryTypes.includes("longtask"),
          load: navigation?.loadEventEnd ?? 0,
          tasks: window.longTasks,
          fileBytes: files.reduce((sum, file) => sum + file.transferSize, 0),
          inline: [...document.querySelectorAll("script:not([src])")]
            .filter(
              (script) => !(script.getAttribute("type") ?? "").includes("json"),
            )
            .map((script) => script.textContent)
            .join("\n"),
        };
      });
      await context.close();

      expect(seen.observed, "the browser reports long tasks").toBe(true);
      expect(seen.load, "the page fired load").toBeGreaterThan(0);
      runs.push({
        // Inline scripts travel inside the gzipped HTML; count them as such.
        scriptBytes:
          seen.fileBytes + (seen.inline ? gzipSync(seen.inline).length : 0),
        blockingAfterLoadMs: Math.round(blockingAfter(seen.tasks, seen.load)),
        longestTaskMs: Math.round(longestTask(seen.tasks)),
      });
    }

    const measured = medianOf(runs);
    console.log(`${path} median ${JSON.stringify(measured)}`);
    expect(overBudget(measured), `runs: ${JSON.stringify(runs)}`).toEqual([]);
  });
}

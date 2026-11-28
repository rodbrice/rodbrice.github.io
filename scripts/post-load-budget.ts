/**
 * The post-load budget: what a page may still cost once it has loaded, on a
 * phone whose CPU is four times slower. `tests/post-load/` measures each page
 * three times and holds the median of every number to these limits.
 */
export const POST_LOAD_BUDGET = {
  /** Every script file's transfer size plus the gzipped inline scripts. */
  scriptBytes: 30 * 1024,
  /** Sum of (task − 50 ms) over the long tasks that start after `load`. */
  blockingAfterLoadMs: 300,
  /** The longest task from navigation to 8 s after `load`. */
  longestTaskMs: 250,
} as const;

/** CPU slowdown applied to the page, as Lighthouse does for mobile. */
export const CPU_SLOWDOWN = 4;
/** How long the test keeps watching the page after its `load` event. */
export const WATCH_AFTER_LOAD_MS = 8000;
/** Runs per page; the budget applies to the median of each number. */
export const RUNS = 3;

export type Budget = typeof POST_LOAD_BUDGET;
export type Measurement = Record<keyof Budget, number>;

/** A long task as the Long Tasks API reports it: [start, duration] in ms. */
export type Task = readonly [number, number];

export function median(values: readonly number[]): number {
  if (values.length === 0) throw new Error("median of no values");
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? (sorted[middle] ?? 0)
    : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
}

/** Total blocking time of the tasks that start at or after `load`. */
export const blockingAfter = (tasks: readonly Task[], load: number): number =>
  tasks
    .filter(([start]) => start >= load)
    .reduce((sum, [, duration]) => sum + Math.max(0, duration - 50), 0);

export const longestTask = (tasks: readonly Task[]): number =>
  Math.max(0, ...tasks.map(([, duration]) => duration));

/** The median of each number across runs. */
export function medianOf(runs: readonly Measurement[]): Measurement {
  const pick = (key: keyof Budget) => median(runs.map((run) => run[key]));
  return {
    scriptBytes: pick("scriptBytes"),
    blockingAfterLoadMs: pick("blockingAfterLoadMs"),
    longestTaskMs: pick("longestTaskMs"),
  };
}

/** The numbers over budget, as readable lines; empty when the page passes. */
export const overBudget = (
  measured: Measurement,
  budget: Budget = POST_LOAD_BUDGET,
): string[] =>
  (Object.keys(budget) as (keyof Budget)[])
    .filter((key) => measured[key] > budget[key])
    .map(
      (key) =>
        `${key}: ${String(measured[key])} > ${String(budget[key])} allowed`,
    );

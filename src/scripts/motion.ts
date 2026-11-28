/**
 * How far an element is through its scroll range, as CSS scroll-driven
 * animations measure it, for browsers that lack them. A range is written in an
 * element's `data-scroll` attribute as "<kind> <start> <end>", the same range
 * its stylesheet gives `animation-range`:
 *
 * - `scroll`: the page's scroll position, start and end in % of the viewport
 *   height (`scroll(root)` with `animation-range: 0 60vh` is "scroll 0 60");
 * - `cover`, `contain`, `entry`: the view timeline range of that name, start
 *   and end in % of it (`cover 10% cover 60%` is "cover 10 60"), and an
 *   optional fourth number, the timeline's inset in % of the viewport height
 *   at the top and bottom (`view(block 50%)` with `cover 0% cover 10%` is
 *   "cover 0 10 50").
 */
export interface ScrollRange {
  kind: "scroll" | "cover" | "contain" | "entry";
  start: number;
  end: number;
  inset: number;
}

/** Where an element's box is, in pixels; see scrollProgress. */
export interface ScrollBox {
  top: number;
  height: number;
  viewport: number;
  scrollY: number;
}

const KINDS = new Set(["scroll", "cover", "contain", "entry"]);

/** Reads a `data-scroll` value; anything malformed gives undefined. */
export function parseScrollRange(value: string | undefined) {
  const [kind = "", start, end, inset = "0", ...rest] = (value ?? "")
    .trim()
    .split(/\s+/);
  const range = {
    kind,
    start: Number(start),
    end: Number(end),
    inset: Number(inset),
  };
  return KINDS.has(kind) &&
    rest.length === 0 &&
    Number.isFinite(range.start) &&
    Number.isFinite(range.end) &&
    range.end > range.start &&
    range.inset >= 0 &&
    range.inset <= 50
    ? (range as ScrollRange)
    : undefined;
}

/**
 * Progress from 0 to 1 through a range, for an element whose box starts `top`
 * pixels below the top of a `viewport` pixels tall window, `height` pixels
 * tall, after the page scrolled `scrollY` pixels.
 */
export function scrollProgress(
  { kind, start, end, inset }: ScrollRange,
  box: ScrollBox,
) {
  // The inset shrinks the window the element is measured against.
  const margin = (box.viewport * inset) / 100;
  const viewport = box.viewport - 2 * margin;
  const top = box.top - margin;
  const { height } = box;
  const bottom = top + height;
  let percent = (box.scrollY / box.viewport) * 100;
  if (kind === "cover")
    percent = ((viewport - top) / (viewport + height)) * 100;
  else if (kind === "entry")
    percent = ((viewport - top) / Math.min(height, viewport)) * 100;
  else if (kind === "contain")
    percent =
      height > viewport
        ? (-top / (height - viewport)) * 100
        : ((viewport - bottom) / (viewport - height)) * 100;
  const progress = (percent - start) / (end - start);
  return Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 1;
}

/**
 * Where the browser cannot drive animations by scrolling and motion is welcome,
 * mark the root element so the stylesheet pauses each `[data-scroll]`
 * animation, then set its progress as the page scrolls. The range is measured
 * on the element, or on its closest ancestor matching `data-scroll-source`.
 */
export function initScrollFallback() {
  if (
    CSS.supports("animation-timeline: view()") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const items = [
    ...document.querySelectorAll<HTMLElement>("[data-scroll]"),
  ].flatMap((element) => {
    const range = parseScrollRange(element.dataset.scroll);
    const source =
      element.closest<HTMLElement>(element.dataset.scrollSource ?? "*") ??
      element;
    return range ? [{ element, range, source }] : [];
  });
  if (items.length === 0) return;
  document.documentElement.dataset.scrollFallback = "";
  let frame = 0;
  const update = () => {
    frame = 0;
    // Measure every box before writing any style, so layout runs once.
    const progress = items.map(({ range, source }) => {
      const { top, height } = source.getBoundingClientRect();
      return scrollProgress(range, {
        top,
        height,
        viewport: innerHeight,
        scrollY,
      });
    });
    items.forEach(({ element }, index) => {
      element.style.setProperty(
        "--scroll-progress",
        (progress[index] ?? 0).toFixed(4),
      );
    });
  };
  const request = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  update();
}

/** The part of a DOMRect that tiltFromPointer reads. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * The pointer's position over a box, from -1 at its left or top edge to 1 at its
 * right or bottom edge, clamped to that range. An empty box gives the centre.
 */
export function tiltFromPointer(
  clientX: number,
  clientY: number,
  box: Box,
): { x: number; y: number } {
  const axis = (position: number, start: number, size: number) =>
    size > 0
      ? Math.min(1, Math.max(-1, ((position - start) / size) * 2 - 1))
      : 0;
  return {
    x: axis(clientX, box.left, box.width),
    y: axis(clientY, box.top, box.height),
  };
}

/**
 * The opening scene: one button pauses every looping animation on the page
 * (WCAG 2.2.2) by marking the root element, and a fine pointer tilts the scene
 * by a few degrees. Reduced motion leaves the scene still and untilted.
 */
export function initAppFlow() {
  const root = document.documentElement;
  const buttons = [
    ...document.querySelectorAll<HTMLButtonElement>("[data-pause-motion]"),
  ];
  for (const button of buttons) {
    button.dataset.ready = "";
    button.addEventListener("click", () => {
      const paused = root.dataset.motion !== "paused";
      if (paused) root.dataset.motion = "paused";
      else delete root.dataset.motion;
      for (const each of buttons)
        each.setAttribute("aria-pressed", String(paused));
    });
  }

  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  if (!matchMedia("(pointer: fine)").matches) return;
  for (const stage of document.querySelectorAll<HTMLElement>("[data-tilt]")) {
    const host = stage.closest("section") ?? stage;
    let frame = 0;
    let tilt = { x: 0, y: 0 };
    const apply = () => {
      frame = 0;
      stage.style.setProperty("--tilt-x", tilt.x.toFixed(3));
      stage.style.setProperty("--tilt-y", tilt.y.toFixed(3));
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    host.addEventListener("pointermove", (event) => {
      if (reduce.matches) return;
      tilt = tiltFromPointer(
        event.clientX,
        event.clientY,
        host.getBoundingClientRect(),
      );
      request();
    });
    host.addEventListener("pointerleave", () => {
      tilt = { x: 0, y: 0 };
      request();
    });
  }
}

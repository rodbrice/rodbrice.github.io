import { describe, expect, it } from "vitest";

import { parseScrollRange, scrollProgress } from "./motion.ts";
import type { ScrollRange } from "./motion.ts";

const range = (value: string): ScrollRange => {
  const parsed = parseScrollRange(value);
  if (!parsed) throw new Error(`Malformed range ${value}`);
  return parsed;
};
const viewport = 800;

describe("parseScrollRange", () => {
  it("reads a kind, a start and an end, with an optional inset", () => {
    expect(parseScrollRange("scroll 0 60")).toEqual({
      kind: "scroll",
      start: 0,
      end: 60,
      inset: 0,
    });
    expect(parseScrollRange(" cover  0 10 50 ")).toEqual({
      kind: "cover",
      start: 0,
      end: 10,
      inset: 50,
    });
  });

  it("reads decimal starts and ends", () => {
    expect(parseScrollRange("contain 52.89 55.39")).toEqual({
      kind: "contain",
      start: 52.89,
      end: 55.39,
      inset: 0,
    });
  });

  it("rejects anything malformed", () => {
    for (const value of [
      undefined,
      "",
      "cover",
      "cover 0",
      "exit 0 100",
      "cover 0 x",
      "cover 60 10",
      "cover 0 100 60",
      "cover 0 100 -1",
      "cover 0 100 50 1",
    ])
      expect(parseScrollRange(value)).toBeUndefined();
  });
});

describe("scrollProgress", () => {
  it("follows the page's scroll in % of the viewport height", () => {
    const name = range("scroll 0 60");
    const at = (scrollY: number) =>
      scrollProgress(name, { top: 0, height: 0, viewport, scrollY });
    expect(at(0)).toBe(0);
    expect(at(240)).toBe(0.5);
    expect(at(480)).toBe(1);
    expect(at(2000)).toBe(1);
  });

  it("covers from the top edge entering to the bottom edge leaving", () => {
    const cover = range("cover 0 100");
    const at = (top: number) =>
      scrollProgress(cover, { top, height: 400, viewport, scrollY: 0 });
    expect(at(900)).toBe(0);
    expect(at(800)).toBe(0);
    expect(at(200)).toBe(0.5);
    expect(at(-400)).toBe(1);
  });

  it("takes part of a range, clamped to it", () => {
    const part = range("cover 10 60");
    const at = (top: number) =>
      scrollProgress(part, { top, height: 400, viewport, scrollY: 0 });
    // 10 % of the 1200 px cover range is 120 px, 60 % is 720 px.
    expect(at(800 - 120)).toBe(0);
    expect(at(800 - 420)).toBe(0.5);
    expect(at(800 - 720)).toBe(1);
  });

  it("contains a box taller than the viewport while it fills it", () => {
    const pinned = range("contain 0 100");
    const at = (top: number) =>
      scrollProgress(pinned, { top, height: 2000, viewport, scrollY: 0 });
    expect(at(100)).toBe(0);
    expect(at(0)).toBe(0);
    expect(at(-600)).toBe(0.5);
    expect(at(-1200)).toBe(1);
  });

  it("contains a shorter box while it is wholly in view", () => {
    const shorter = range("contain 0 100");
    const at = (top: number) =>
      scrollProgress(shorter, { top, height: 200, viewport, scrollY: 0 });
    expect(at(600)).toBe(0);
    expect(at(300)).toBe(0.5);
    expect(at(0)).toBe(1);
  });

  it("enters from the top edge entering until the box is in view", () => {
    const entry = range("entry 0 100");
    const at = (top: number) =>
      scrollProgress(entry, { top, height: 200, viewport, scrollY: 0 });
    expect(at(800)).toBe(0);
    expect(at(700)).toBe(0.5);
    expect(at(600)).toBe(1);
  });

  it("measures against the middle of the viewport with a 50 % inset", () => {
    const rail = range("cover 0 100 50");
    const at = (top: number) =>
      scrollProgress(rail, { top, height: 1000, viewport, scrollY: 0 });
    // The rail starts when the box's top reaches the middle and ends when
    // its bottom does.
    expect(at(400)).toBe(0);
    expect(at(-100)).toBe(0.5);
    expect(at(-600)).toBe(1);
  });
});

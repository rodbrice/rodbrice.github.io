import { describe, expect, it } from "vitest";

import { tiltFromPointer } from "./app-flow.ts";

const box = { left: 100, top: 50, width: 400, height: 200 };

describe("tiltFromPointer", () => {
  it("is zero at the centre of the box", () => {
    expect(tiltFromPointer(300, 150, box)).toEqual({ x: 0, y: 0 });
  });

  it("reaches -1 and 1 at the edges", () => {
    expect(tiltFromPointer(100, 50, box)).toEqual({ x: -1, y: -1 });
    expect(tiltFromPointer(500, 250, box)).toEqual({ x: 1, y: 1 });
    expect(tiltFromPointer(400, 100, box)).toEqual({ x: 0.5, y: -0.5 });
  });

  it("clamps a pointer outside the box", () => {
    expect(tiltFromPointer(0, 1000, box)).toEqual({ x: -1, y: 1 });
  });

  it("stays at the centre for an empty box", () => {
    expect(
      tiltFromPointer(10, 10, { left: 0, top: 0, width: 0, height: 0 }),
    ).toEqual({ x: 0, y: 0 });
  });
});

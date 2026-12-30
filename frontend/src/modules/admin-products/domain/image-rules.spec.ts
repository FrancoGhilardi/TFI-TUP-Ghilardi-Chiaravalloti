import { describe, expect, it } from "vitest";

import {
  checkImageFile,
  dropMove,
  MAX_IMAGE_BYTES,
  moveItem,
  isCompleteJpeg,
  uploadSize,
} from "./image-rules";

describe("checkImageFile", () => {
  it.each(["image/jpeg", "image/png", "image/webp"])("takes %s", (type) => {
    expect(checkImageFile({ type, size: 1000 })).toEqual({ ok: true });
  });

  it.each(["image/gif", "image/svg+xml", "application/pdf", ""])("refuses the type %j", (type) => {
    expect(checkImageFile({ type, size: 1000 })).toEqual({ ok: false, reason: "type" });
  });

  it("takes exactly 10 MB and refuses a byte more", () => {
    expect(checkImageFile({ type: "image/png", size: MAX_IMAGE_BYTES })).toEqual({ ok: true });
    expect(checkImageFile({ type: "image/png", size: MAX_IMAGE_BYTES + 1 })).toEqual({
      ok: false,
      reason: "size",
    });
  });
});

describe("moveItem", () => {
  it("moves an item forward and backward", () => {
    expect(moveItem(["a", "b", "c", "d"], 0, 2)).toEqual(["b", "c", "a", "d"]);
    expect(moveItem(["a", "b", "c", "d"], 3, 1)).toEqual(["a", "d", "b", "c"]);
  });

  it("does not change the list it was given", () => {
    const original = ["a", "b"];

    moveItem(original, 0, 1);

    expect(original).toEqual(["a", "b"]);
  });

  it.each([
    [0, 0],
    [-1, 1],
    [1, -1],
    [5, 0],
    [0, 5],
  ])("leaves the order alone for a move from %i to %i", (from, to) => {
    expect(moveItem(["a", "b"], from, to)).toEqual(["a", "b"]);
  });
});

describe("dropMove", () => {
  const ids = ["a", "b", "c", "d"];

  it("tells where the dragged item was and where it was dropped", () => {
    expect(dropMove(ids, "a", "c")).toEqual({ from: 0, to: 2 });
    expect(dropMove(ids, "d", "b")).toEqual({ from: 3, to: 1 });
  });

  it.each([
    ["a", "a"],
    ["a", undefined],
    ["x", "b"],
    ["a", "x"],
  ])("says nothing moved for %s dropped on %s", (active, over) => {
    expect(dropMove(ids, active, over)).toBeUndefined();
  });
});

describe("uploadSize", () => {
  it.each([
    ["a landscape photo", 4000, 3000, { width: 2000, height: 1500 }],
    ["a portrait photo", 3000, 4000, { width: 1200, height: 1600 }],
    ["one already small", 800, 600, { width: 800, height: 600 }],
  ])("covers the store version with %s", (_case, width, height, expected) => {
    expect(uploadSize(width, height)).toEqual(expected);
  });
});

describe("isCompleteJpeg", () => {
  const start = [0xff, 0xd8];
  const thumbnail = [0xff, 0xe1, 0x00, 0x04, 0xff, 0xd9];
  const scan = [0xff, 0xda, 0x00, 0x02, 0x12, 0xff, 0x00, 0xff, 0xd0, 0x34];
  const end = [0xff, 0xd9];

  it.each([
    ["a whole file", [...start, ...thumbnail, ...scan, ...end], true],
    ["one with data after its end", [...start, ...scan, ...end, 0x53, 0x45], true],
    ["one with several scans", [...start, ...scan, ...scan, ...end], true],
    ["one cut inside its scan", [...start, ...thumbnail, ...scan], false],
    ["one cut inside a segment", [...start, 0xff, 0xe1, 0x40, 0x00, 0x12], false],
  ])("tells %s", (_case, bytes, expected) => {
    expect(isCompleteJpeg(new Uint8Array(bytes))).toBe(expected);
  });
});

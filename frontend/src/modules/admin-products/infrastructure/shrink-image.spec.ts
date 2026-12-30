// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { shrinkImage } from "./shrink-image";

const HEAVY = 600 * 1024;

/** The start of the image, its one scan of `bytes` of data and the end marker. */
const jpeg = (bytes: number) =>
  new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0x00, 0x02, ...new Uint8Array(bytes), 0xff, 0xd9]);

const imageFile = (type: string, bytes = HEAVY, name = "photo.jpg") =>
  new File([jpeg(bytes)], name, { type });

/** jsdom draws nothing, so the decoder and the canvas answer what each case needs. */
function fakeBrowser({
  width = 4000,
  height = 3000,
  writes = ["image/webp", "image/jpeg", "image/png"],
  bytes = 1000,
} = {}) {
  const close = vi.fn();
  vi.stubGlobal(
    "createImageBitmap",
    vi.fn(async () => ({ width, height, close })),
  );
  const drawImage = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage,
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((done, type = "") => {
    done(new Blob([new Uint8Array(bytes)], { type: writes.includes(type) ? type : "image/png" }));
  });
  return { drawImage, close };
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("shrinkImage", () => {
  it("scales a large image down and writes it as WebP", async () => {
    const { drawImage, close } = fakeBrowser();

    const result = await shrinkImage(imageFile("image/jpeg"));

    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 2000, 1500);
    expect(result.name).toBe("photo.webp");
    expect(result.type).toBe("image/webp");
    expect(result.size).toBe(1000);
    expect(close).toHaveBeenCalled();
  });

  it("keeps a small and light image as it is", async () => {
    const { drawImage } = fakeBrowser({ width: 800, height: 1000 });
    const file = imageFile("image/jpeg", 1000);

    await expect(shrinkImage(file)).resolves.toBe(file);
    expect(drawImage).not.toHaveBeenCalled();
  });

  it("falls back to JPEG for a JPEG when the browser cannot write WebP", async () => {
    fakeBrowser({ writes: ["image/jpeg", "image/png"] });

    const result = await shrinkImage(imageFile("image/jpeg"));

    expect(result.name).toBe("photo.jpg");
    expect(result.type).toBe("image/jpeg");
  });

  it("falls back to PNG for a PNG when the browser cannot write WebP", async () => {
    fakeBrowser({ writes: ["image/jpeg", "image/png"] });

    const result = await shrinkImage(imageFile("image/png", HEAVY, "logo.png"));

    expect(result.name).toBe("logo.png");
    expect(result.type).toBe("image/png");
    expect(result.size).toBe(1000);
  });

  it("keeps a JPEG cut short as it is, for the API to reject", async () => {
    const { drawImage } = fakeBrowser();
    const file = new File([jpeg(HEAVY).slice(0, -2)], "cut.jpg", { type: "image/jpeg" });

    await expect(shrinkImage(file)).resolves.toBe(file);
    expect(drawImage).not.toHaveBeenCalled();
  });

  it("keeps the original when the copy is not lighter", async () => {
    const file = imageFile("image/jpeg");
    fakeBrowser({ bytes: file.size });

    await expect(shrinkImage(file)).resolves.toBe(file);
  });

  it("keeps a file it cannot decode, for the API to reject", async () => {
    vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new Error("broken")));
    const file = imageFile("image/jpeg");

    await expect(shrinkImage(file)).resolves.toBe(file);
  });
});

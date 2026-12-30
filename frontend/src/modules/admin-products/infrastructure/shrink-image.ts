import { isCompleteJpeg, uploadSize } from "../domain/image-rules";

const QUALITY = 0.9;
/** A file this light that needs no scaling is not worth encoding again. */
const LIGHT_BYTES = 500 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/webp": "webp",
  "image/jpeg": "jpg",
  "image/png": "png",
};

function encode(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, QUALITY));
}

async function redraw(file: File): Promise<File> {
  // A browser decodes a JPEG cut short and would write it back as a sound one, hiding from the
  // API that it is damaged.
  if (file.type === "image/jpeg" && !isCompleteJpeg(new Uint8Array(await file.arrayBuffer()))) {
    return file;
  }
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const { width, height } = uploadSize(bitmap.width, bitmap.height);
    if (width === bitmap.width && file.size <= LIGHT_BYTES) {
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      return file;
    }
    context.imageSmoothingQuality = "high";
    context.drawImage(bitmap, 0, 0, width, height);

    let blob = await encode(canvas, "image/webp");
    // A browser that cannot write WebP gets the format closest to the source: JPEG for a JPEG,
    // and PNG otherwise, which keeps the transparency.
    if (blob?.type !== "image/webp") {
      blob = await encode(canvas, file.type === "image/jpeg" ? "image/jpeg" : "image/png");
    }
    if (!blob || blob.size >= file.size) {
      return file;
    }
    const name = `${file.name.replace(/\.[^.]*$/, "")}.${EXTENSIONS[blob.type]}`;
    return new File([blob], name, { type: blob.type });
  } finally {
    bitmap.close();
  }
}

/**
 * A lighter copy of an image to upload, since the API keeps the original as it receives it.
 * Whatever cannot be redrawn goes as it is, for the API to check.
 */
export async function shrinkImage(file: File): Promise<File> {
  try {
    return await redraw(file);
  } catch {
    return file;
  }
}

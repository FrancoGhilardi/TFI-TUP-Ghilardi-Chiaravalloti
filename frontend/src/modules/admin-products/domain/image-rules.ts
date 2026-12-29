export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
/** The API takes images of up to 10 MB. */
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGES = 5;
export const MAX_ALT_TEXT_LENGTH = 255;
/** The largest version the store shows; the API crops and scales every image to fit in it. */
const STORE_IMAGE = { width: 1200, height: 1500 };

type ImageCheck = { ok: true } | { ok: false; reason: "type" | "size" };

/** Whether a picked file is one the API will take; the API itself looks at the real content. */
export function checkImageFile({ type, size }: { type: string; size: number }): ImageCheck {
  if (!(IMAGE_TYPES as readonly string[]).includes(type)) {
    return { ok: false, reason: "type" };
  }
  return size > MAX_IMAGE_BYTES ? { ok: false, reason: "size" } : { ok: true };
}

/**
 * The size to upload an image with: just enough to cover the store version, keeping its
 * proportions, and never larger than it already is.
 */
export function uploadSize(width: number, height: number): { width: number; height: number } {
  const scale = Math.min(1, Math.max(STORE_IMAGE.width / width, STORE_IMAGE.height / height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

const JPEG_END = 0xd9;
const JPEG_SCAN = 0xda;

/** Markers that carry no length: the restarts inside a scan and the temporary one. */
const isBareMarker = (marker: number) => marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7);

/**
 * Whether a JPEG goes on to its end marker, which a file cut short lacks. Segments are skipped
 * by their length, so the end of an embedded thumbnail does not count, and whatever some
 * cameras add after the end is ignored.
 */
export function isCompleteJpeg(bytes: Uint8Array): boolean {
  let at = 2;
  while (at + 1 < bytes.length) {
    const marker = bytes[at + 1];
    if (bytes[at] !== 0xff || marker === 0xff) {
      at += 1;
    } else if (marker === JPEG_END) {
      return true;
    } else if (marker === 0x00 || isBareMarker(marker)) {
      at += 2;
    } else {
      const length = (bytes[at + 2] << 8) | bytes[at + 3];
      at += 2 + length;
      if (marker === JPEG_SCAN) {
        // Compressed data has no length: it runs up to the next marker.
        while (
          at + 1 < bytes.length &&
          (bytes[at] !== 0xff || bytes[at + 1] === 0x00 || isBareMarker(bytes[at + 1]))
        ) {
          at += 1;
        }
      }
    }
  }
  return false;
}

/** Where the dragged item goes: its position and the one it was dropped on, or nothing if it did not move. */
export function dropMove(
  ids: readonly string[],
  activeId: string,
  overId: string | undefined,
): { from: number; to: number } | undefined {
  const from = ids.indexOf(activeId);
  const to = overId === undefined ? -1 : ids.indexOf(overId);
  return from < 0 || to < 0 || from === to ? undefined : { from, to };
}

/** A copy of `items` with the one at `from` moved to `to`; out-of-range moves change nothing. */
export function moveItem<T>(items: readonly T[], from: number, to: number): T[] {
  const moved = [...items];
  if (from === to || from < 0 || to < 0 || from >= items.length || to >= items.length) {
    return moved;
  }
  const [item] = moved.splice(from, 1);
  moved.splice(to, 0, item);
  return moved;
}

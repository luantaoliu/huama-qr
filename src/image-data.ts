/** Decoded RGBA pixels, row-major, 4 bytes per pixel. */
export interface RgbaImage {
  width: number;
  height: number;
  data: Uint8Array | Uint8ClampedArray;
}

/** Longest side kept after decoding. The finest halftone grid is 177 × 3 = 531 dots. */
export const MAX_DECODED_SIDE = 640;
const CACHE_LIMIT = 8;

interface ImageCache {
  decoded: Map<string, RgbaImage>;
  loading: Map<string, Promise<RgbaImage>>;
}

// `huama-qr` and `huama-qr/node` are separate bundles; a global keeps one cache for both.
const scope = globalThis as typeof globalThis & { [key: symbol]: ImageCache | undefined };
const key = Symbol.for('huama-qr.decoded-images');
const { decoded, loading } = scope[key] ??= { decoded: new Map(), loading: new Map() };

export function getDecodedImage(source: string): RgbaImage | undefined {
  return decoded.get(source);
}

/** Decode `source` once with `decode` and keep the pixels for synchronous rendering. */
export function loadImage(source: string, decode: (source: string) => Promise<RgbaImage>): Promise<RgbaImage> {
  const ready = decoded.get(source);
  if (ready) return Promise.resolve(ready);
  let pending = loading.get(source);
  if (!pending) {
    pending = decode(source).then((image) => {
      decoded.set(source, image);
      if (decoded.size > CACHE_LIMIT) decoded.delete(decoded.keys().next().value!);
      return image;
    }).finally(() => loading.delete(source));
    loading.set(source, pending);
  }
  return pending;
}


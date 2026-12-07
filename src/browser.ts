import { MAX_DECODED_SIDE, type RgbaImage } from './image-data.js';

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export function svgBlob(svg: string): Blob {
  return new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
}

export function parseSvg(document: Document, svg: string): SVGSVGElement {
  const template = document.createElement('template');
  template.innerHTML = svg;
  return template.content.firstElementChild as SVGSVGElement;
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Fetch a remote image and inline it as a data URL. */
export async function embedImage(
  url: string,
  crossOrigin?: 'anonymous' | 'use-credentials',
): Promise<string> {
  const response = await fetch(url, {
    credentials: crossOrigin === 'use-credentials' ? 'include' : 'same-origin',
  });
  if (!response.ok) throw new Error(`Unable to load ${url} (HTTP ${response.status}).`);

  const blob = await response.blob();
  if (!IMAGE_TYPES.includes(blob.type)) throw new TypeError('Remote images must be PNG, JPEG or WebP.');
  return blobToDataUrl(blob);
}

/** Decode an image into RGBA pixels with a canvas. */
export async function decodeImage(source: string): Promise<RgbaImage> {
  const image = new Image();
  const remote = source.startsWith('https:');
  if (remote) image.crossOrigin = 'anonymous';
  image.src = source;
  try {
    await image.decode();
  } catch {
    throw new Error(remote
      ? 'Unable to load the halftone picture; the server must allow CORS.'
      : 'Unable to decode the halftone picture.');
  }
  const scale = Math.min(1, MAX_DECODED_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('2D canvas is unavailable.');
  context.drawImage(image, 0, 0, width, height);
  return { width, height, data: context.getImageData(0, 0, width, height).data };
}

/** Rasterize an SVG into `canvas`. Transparent areas stay transparent. */
export async function paintCanvas(canvas: HTMLCanvasElement, svg: string, scale = 1) {
  if (!Number.isFinite(scale) || scale <= 0 || scale > 4) {
    throw new RangeError('scale must be greater than 0 and at most 4.');
  }
  const source = URL.createObjectURL(svgBlob(svg));
  try {
    const image = canvas.ownerDocument.createElement('img');
    image.src = source;
    await image.decode();
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D canvas is unavailable.');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
  } finally {
    URL.revokeObjectURL(source);
  }
}

export function pngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob?.type === 'image/png') resolve(blob);
      else reject(new Error('This browser cannot export PNG.'));
    }, 'image/png');
  });
}

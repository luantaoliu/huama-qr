import type { RasterExtension } from './types.js';

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export function svgBlob(svg: string): Blob {
  return new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
}

export function parseSvg(document: Document, svg: string): SVGSVGElement {
  const template = document.createElement('template');
  template.innerHTML = svg;
  return template.content.firstElementChild as SVGSVGElement;
}

export async function embedLogo(
  url: string,
  crossOrigin?: 'anonymous' | 'use-credentials',
): Promise<string> {
  const response = await fetch(url, {
    credentials: crossOrigin === 'use-credentials' ? 'include' : 'same-origin',
  });
  if (!response.ok) throw new Error(`Unable to load the logo (HTTP ${response.status}).`);

  const blob = await response.blob();
  if (!IMAGE_TYPES.includes(blob.type)) throw new TypeError('Remote logos must be PNG, JPEG or WebP.');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function paintCanvas(canvas: HTMLCanvasElement, svg: string, opaque = false) {
  const source = URL.createObjectURL(svgBlob(svg));
  try {
    const image = canvas.ownerDocument.createElement('img');
    image.src = source;
    await image.decode();
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('2D canvas is unavailable.');
    if (opaque) {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(image, 0, 0);
  } finally {
    URL.revokeObjectURL(source);
  }
}

export async function rasterBlob(canvas: HTMLCanvasElement, extension: RasterExtension): Promise<Blob> {
  const mime = `image/${extension}`;
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob?.type === mime) resolve(blob);
      else reject(new Error(`This browser cannot export ${extension.toUpperCase()}.`));
    }, mime);
  });
}

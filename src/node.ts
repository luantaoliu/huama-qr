import { Buffer } from 'node:buffer';

import { renderSvg } from './svg.js';
import type { FileExtension, RadialQrOptions } from './types.js';

export type * from './types.js';
export { renderSvg } from './svg.js';

export async function getRawData(options: RadialQrOptions, extension: FileExtension = 'svg'): Promise<Buffer> {
  const svg = Buffer.from(renderSvg(options));
  if (extension === 'svg') return svg;
  if (extension !== 'png' && extension !== 'jpeg' && extension !== 'webp') {
    throw new TypeError('Unsupported file extension.');
  }
  if (options.image?.startsWith('https://')) {
    throw new TypeError('Node.js raster exports require the logo as a base64 image data URL.');
  }
  const { default: sharp } = await import('sharp');
  const image = sharp(svg);
  if (extension === 'jpeg') return image.flatten({ background: '#ffffff' }).jpeg().toBuffer();
  return image.toFormat(extension).toBuffer();
}

export function renderPng(options: RadialQrOptions): Promise<Buffer> {
  return getRawData(options, 'png');
}

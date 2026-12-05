import { Buffer } from 'node:buffer';

import { renderSvg } from './svg.js';
import type { RadialQrOptions } from './types.js';

export type * from './types.js';
export { renderSvg } from './svg.js';

export async function renderPng(options: RadialQrOptions): Promise<Buffer> {
  const svg = renderSvg(options);
  const { default: sharp } = await import('sharp');
  return sharp(Buffer.from(svg)).png().toBuffer();
}

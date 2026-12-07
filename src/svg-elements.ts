import type { ImageShape } from './types.js';

export const GRID_SIZE = 600;
export const GRID_CENTER = GRID_SIZE / 2;

export function coordinate(value: number) {
  return Number(value.toFixed(3));
}

export function checkColor(color: string) {
  if (!/^(?:#(?:[a-f\d]{3,4}|[a-f\d]{6}|[a-f\d]{8})|[a-z]+|(?:rgba?|hsla?)\([\d.,%+ /-]+\))$/i.test(color)) {
    throw new TypeError('Expected a hex, named, RGB or HSL color.');
  }
}

export function escapeXml(value: string) {
  // Drop control characters that XML cannot represent, then escape markup.
  return value
    .replace(/[^\x09\x0a\x0d\x20-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, '')
    .replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
    })[character]!);
}

export function circle(x: number, y: number, radius: number, fill?: string) {
  return `<circle cx="${x}" cy="${y}" r="${radius}"${fill ? ` fill="${fill}"` : ''}/>`;
}

function imageOutline(x: number, y: number, size: number, shape: ImageShape, fill?: string) {
  if (shape === 'circle') return circle(x, y, coordinate(size / 2), fill);
  const rx = shape === 'rounded' ? ` rx="${coordinate(size * 0.22)}" ry="${coordinate(size * 0.22)}"` : '';
  const fillAttr = fill ? ` fill="${fill}"` : '';
  return `<rect x="${coordinate(x - size / 2)}" y="${coordinate(y - size / 2)}" width="${coordinate(size)}" height="${coordinate(size)}"${rx}${fillAttr}/>`;
}

export interface ImageBorder {
  width: number;
  color: string;
}

export function drawImage(
  image: string,
  x: number,
  y: number,
  size: number,
  clipId: string,
  shape: ImageShape = 'circle',
  crossOrigin?: 'anonymous' | 'use-credentials',
  border?: ImageBorder,
) {
  const credentials = crossOrigin && image.startsWith('https:') ? ` crossorigin="${crossOrigin}"` : '';
  const frame = border && border.width > 0 && border.color !== 'transparent'
    ? imageOutline(x, y, size + border.width * 2, shape, border.color)
    : '';
  return `<defs><clipPath id="${clipId}">${imageOutline(x, y, size, shape)}</clipPath></defs>` +
    frame +
    `<image href="${escapeXml(image)}"${credentials} x="${coordinate(x - size / 2)}" y="${coordinate(y - size / 2)}" width="${coordinate(size)}" height="${coordinate(size)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>`;
}

export function drawBadge(
  badge: true | string,
  corner: number,
  size: number,
  background: string,
  clipId: string,
) {
  if (typeof badge === 'string') return drawImage(badge, corner, corner, size, clipId);

  return circle(corner, corner, size / 2) +
    `<g transform="translate(${corner} ${corner}) scale(${size / 32})" fill="none" stroke="${background}" stroke-width="1.9" stroke-linecap="round">` +
    '<path d="M-1.5-3 2.7-7.2a3.2 3.2 0 0 1 4.5 4.5L3.6.9a3.2 3.2 0 0 1-4.5 0M1.5 3l-4.2 4.2a3.2 3.2 0 0 1-4.5-4.5l3.6-3.6a3.2 3.2 0 0 1 4.5 0"/>' +
    '</g>';
}

import type { ImageShape } from './types.js';

export const GRID_SIZE = 600;
export const GRID_CENTER = GRID_SIZE / 2;

export function coordinate(value: number) {
  return Number(value.toFixed(3));
}

export function checkColor(color: string) {
  if (!/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(color)) {
    throw new TypeError('Colors must use #RGB or #RRGGBB hex notation.');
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

function imageOutline(x: number, y: number, size: number, shape: ImageShape) {
  return shape === 'circle'
    ? circle(x, y, size / 2)
    : `<rect x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}"/>`;
}

export function drawImage(
  image: string,
  x: number,
  y: number,
  size: number,
  clipId: string,
  shape: ImageShape = 'circle',
  backing?: { color: string; padding: number },
) {
  const backdrop = backing
    ? `<g fill="${backing.color}">${imageOutline(x, y, size + backing.padding * 2, shape)}</g>`
    : '';
  return backdrop + `<defs><clipPath id="${clipId}">${imageOutline(x, y, size, shape)}</clipPath></defs>` +
    `<image href="${image}" x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>`;
}

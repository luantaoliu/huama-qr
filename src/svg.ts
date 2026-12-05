import { encodeRadialUrl, FINDER_RAYS } from './encode.js';
import type { RadialQrOptions, RadialQrStyle } from './types.js';

const GRID_SIZE = 600;
const CENTER = GRID_SIZE / 2;
const CELL = GRID_SIZE / 54;
const BASE64_IMAGE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;

function checkImage(image?: string | null) {
  if (image != null && !BASE64_IMAGE.test(image)) {
    throw new TypeError('Images must be base64 PNG, JPEG, or WebP data URLs.');
  }
}

function checkColor(color: string) {
  if (!/^#(?:[a-f\d]{3}|[a-f\d]{6})$/i.test(color)) {
    throw new TypeError('Colors must use #RGB or #RRGGBB hex notation.');
  }
}

function coordinate(value: number) {
  return Number(value.toFixed(3));
}

function point(ray: number, step: number) {
  const angle = ray * Math.PI / 36;
  const radius = (step + 10.5) * CELL;
  return [
    coordinate(CENTER - Math.cos(angle) * radius),
    coordinate(CENTER - Math.sin(angle) * radius),
  ];
}

function circle(x: number, y: number, radius: number, fill?: string) {
  return `<circle cx="${x}" cy="${y}" r="${radius}"${fill ? ` fill="${fill}"` : ''}/>`;
}

function drawRun(marks: string[], ray: number, start: number, end: number) {
  const [x, y] = point(ray, start);
  if (start === end) {
    marks.push(circle(x, y, 5.42));
    return;
  }
  const [endX, endY] = point(ray, end);
  marks.push(`<path d="M${x} ${y}L${endX} ${endY}" stroke="currentColor" stroke-width="10.83" stroke-linecap="round"/>`);
}

function drawCells(cells: number[], ray: number, style: RadialQrStyle) {
  const marks: string[] = [];
  let runStart = -1;
  for (let step = 0; step <= cells.length; step++) {
    if (style === 'classic') {
      if (cells[step] && runStart < 0) runStart = step;
      if (!cells[step] && runStart >= 0) {
        drawRun(marks, ray, runStart, step - 1);
        runStart = -1;
      }
      continue;
    }
    if (!cells[step]) continue;

    const [x, y] = point(ray, step);
    if (style === 'dots') {
      marks.push(circle(x, y, 4.65));
    } else {
      const radius = style === 'blocks' ? 0 : 3.25;
      const height = style === 'blocks' ? 8.7 : 6.5;
      marks.push(`<rect x="-4.35" y="${-height / 2}" width="8.7" height="${height}" rx="${radius}" transform="translate(${x} ${y}) rotate(${ray * 5})"/>`);
    }
  }
  return marks.join('');
}

function drawImage(image: string, x: number, y: number, diameter: number, clipId: string) {
  const radius = diameter / 2;
  return `<defs><clipPath id="${clipId}">${circle(x, y, radius)}</clipPath></defs>` +
    `<image href="${image}" x="${x - radius}" y="${y - radius}" width="${diameter}" height="${diameter}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>`;
}

let nextId = 0;

export function renderSvg(options: RadialQrOptions): string {
  const { data, size = 600, margin = 0, image, badge } = options;
  const { color = '#000000', type = 'classic' } = options.dotsOptions ?? {};
  const background = options.backgroundOptions?.color ?? '#ffffff';
  const logoSize = options.imageOptions?.size ?? 0.29;
  if (!Number.isInteger(size) || size < 1 || size > 4096) {
    throw new RangeError('size must be an integer from 1 to 4096 pixels.');
  }
  if (!Number.isFinite(margin) || margin < 0 || margin >= size / 2) {
    throw new RangeError('margin must be non-negative and smaller than half the size.');
  }
  if (!Number.isFinite(logoSize) || logoSize <= 0 || logoSize > 0.34) {
    throw new RangeError('imageOptions.size must be greater than 0 and at most 0.34.');
  }
  if (!['classic', 'dots', 'blocks', 'dashes'].includes(type)) {
    throw new TypeError('Unknown radial QR style.');
  }
  checkColor(color);
  checkColor(background);
  checkImage(image);
  checkImage(badge);

  const rays = encodeRadialUrl(data);
  const marks = rays.map((cells, ray) => drawCells(cells, ray, type)).join('');
  const finders = FINDER_RAYS.map((ray) => {
    const [x, y] = point(ray, 12);
    return circle(x, y, 27.78) + circle(x, y, 18.89, background) + circle(x, y, 5.56);
  }).join('');
  const clipPrefix = image || badge ? `radial-qr-${++nextId}` : '';
  const logoMarkup = image
    ? drawImage(image, CENTER, CENTER, coordinate(GRID_SIZE * logoSize), `${clipPrefix}-logo`)
    : '';
  const badgeMarkup = badge ? drawImage(badge, 476, 476, 112, `${clipPrefix}-badge`) : '';
  const scale = (size - margin * 2) / GRID_SIZE;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Radial QR code">` +
    `<rect width="${size}" height="${size}" fill="${background}"/>` +
    `<g transform="translate(${margin} ${margin}) scale(${scale})" fill="${color}" color="${color}">` +
    marks + finders + logoMarkup + badgeMarkup + '</g></svg>';
}

import { resolvePaint } from './paint.js';
import { drawSquare } from './square.js';
import { drawSunflower } from './sunflower.js';
import { checkColor, coordinate, drawBadge, drawImage, GRID_CENTER, GRID_SIZE } from './svg-elements.js';
import { drawText } from './text.js';
import type { RadialQrOptions } from './types.js';

const BASE64_IMAGE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const MAX_BADGE_SIZE = 112 / GRID_SIZE;
const STYLES = [
  'classic', 'dots', 'blocks', 'dashes', 'square', 'rounded', 'extra-rounded', 'classy', 'classy-rounded',
];

function checkImage(image?: string | null, allowRemote = false) {
  if (image == null || BASE64_IMAGE.test(image)) return;
  if (allowRemote && typeof image === 'string' && image.startsWith('https://')) {
    const url = new URL(image);
    if (!url.username && !url.password) return;
  }
  throw new TypeError('Use a base64 PNG, JPEG or WebP data URL, or an HTTPS URL for the center logo.');
}

let nextId = 0;

export function renderSvg(options: RadialQrOptions): string {
  const { template = 'sunflower', size = 600, width = size, height = size, margin = 0, image } = options;
  const { color = '#000000', type = 'classic' } = options.dotsOptions ?? {};
  const {
    size: logoSize = options.imageOptions?.imageSize ?? (template === 'square' ? 0.23 : 0.29),
    shape = 'circle', margin: logoMargin, hideBackgroundDots, crossOrigin,
  } = options.imageOptions ?? {};

  if (template !== 'sunflower' && template !== 'square') throw new TypeError('Unknown QR template.');
  if (options.type !== undefined && options.type !== 'canvas' && options.type !== 'svg') {
    throw new TypeError('Unknown preview element.');
  }
  if (options.shape !== undefined && options.shape !== 'square' && options.shape !== 'circle') {
    throw new TypeError('Unknown code shape.');
  }
  if (![width, height].every((value) => Number.isInteger(value) && value >= 1 && value <= 4096)) {
    throw new RangeError('width and height must be integers from 1 to 4096 pixels.');
  }
  const side = Math.min(width, height) - 2 * margin;
  if (!Number.isFinite(margin) || margin < 0 || side <= 0) {
    throw new RangeError('margin must be non-negative and smaller than half the shortest side.');
  }
  if (!Number.isFinite(logoSize) || logoSize <= 0 || logoSize > 0.34) {
    throw new RangeError('imageOptions.size must be greater than 0 and at most 0.34.');
  }
  if (logoMargin !== undefined && (!Number.isFinite(logoMargin) || logoMargin < 0 || logoMargin > side * 0.08)) {
    throw new RangeError('imageOptions.margin must be non-negative and at most 8% of the code side.');
  }
  if (shape !== 'circle' && shape !== 'square') throw new TypeError('Unknown logo shape.');
  if (crossOrigin !== undefined && crossOrigin !== 'anonymous' && crossOrigin !== 'use-credentials') {
    throw new TypeError('Unknown imageOptions.crossOrigin value.');
  }
  if (!STYLES.includes(type)) throw new TypeError('Unknown QR style.');
  for (const style of [options.cornersSquareOptions?.type, options.cornersDotOptions?.type]) {
    if (style !== undefined && style !== 'dot' && !STYLES.includes(style)) {
      throw new TypeError('Unknown corner style.');
    }
  }
  checkColor(color);
  checkImage(image, true);

  const origin = { x: (width - side) / 2, y: (height - side) / 2 };
  const needsId = image || options.backgroundOptions?.gradient || options.dotsOptions?.gradient ||
    options.cornersSquareOptions?.gradient || options.cornersDotOptions?.gradient ||
    (options.template !== 'square' && options.badge);
  const id = needsId ? `radial-qr-${++nextId}` : 'radial-qr';
  let symbol: string;
  if (options.template === 'square') {
    symbol = drawSquare(options, type, color, id, { side, ...origin }, image ? {
      image, size: logoSize, shape, margin: logoMargin, crossOrigin, hideBackgroundDots,
    } : undefined);
  } else {
    const { badge, badgeOptions } = options;
    const badgeSize = badgeOptions?.size ?? MAX_BADGE_SIZE;
    if (badge && (!Number.isFinite(badgeSize) || badgeSize <= 0 || badgeSize > MAX_BADGE_SIZE)) {
      throw new RangeError('badgeOptions.size must be greater than 0 and at most 112/600.');
    }
    if (typeof badge !== 'boolean') checkImage(badge);
    const diameter = coordinate(GRID_SIZE * badgeSize);
    const badgeColor = options.backgroundOptions?.color ?? '#ffffff';
    checkColor(badgeColor);
    symbol = drawSunflower(options, type, color, id) +
      (image ? drawImage(image, GRID_CENTER, GRID_CENTER, coordinate(GRID_SIZE * logoSize), `${id}-logo`, shape, crossOrigin) : '') +
      (badge ? drawBadge(badge, 476, diameter, badgeColor === 'transparent' ? '#ffffff' : badgeColor, `${id}-badge`) : '');
  }

  const text = drawText(width, height, options.title, options.description, options.textOptions);
  const background = resolvePaint(options.backgroundOptions, '#ffffff', `${id}-background`, {
    x: 0, y: 0, width, height: text.height,
  });
  const label = template === 'square' ? 'Square QR code' : 'Radial QR code';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${text.height}" viewBox="0 0 ${width} ${text.height}" role="img" aria-label="${label}">` +
    background.defs + `<rect width="${width}" height="${text.height}" fill="${background.fill}"/>` +
    `<g transform="translate(${origin.x} ${origin.y}) scale(${side / GRID_SIZE})" fill="${color}" color="${color}">` +
    symbol + '</g>' + text.markup + '</svg>';
}

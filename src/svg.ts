import { drawSquare } from './square.js';
import { drawSunflower } from './sunflower.js';
import { checkColor, coordinate, drawBadge, drawImage, GRID_CENTER, GRID_SIZE } from './svg-elements.js';
import { drawText } from './text.js';
import type { RadialQrOptions } from './types.js';

const BASE64_IMAGE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const MAX_BADGE_SIZE = 112 / GRID_SIZE;

function checkImage(image?: string | null) {
  if (image != null && !BASE64_IMAGE.test(image)) {
    throw new TypeError('Images must be base64 PNG, JPEG, or WebP data URLs.');
  }
}

let nextId = 0;

export function renderSvg(options: RadialQrOptions): string {
  const { data, template = 'sunflower', size = 600, margin = 0, image, badge } = options;
  const { color = '#000000', type = 'classic' } = options.dotsOptions ?? {};
  const background = options.backgroundOptions?.color ?? '#ffffff';
  const { size: logoSize = template === 'square' ? 0.23 : 0.29, shape = 'circle' } = options.imageOptions ?? {};
  const badgeSize = options.badgeOptions?.size ?? MAX_BADGE_SIZE;

  if (template !== 'sunflower' && template !== 'square') {
    throw new TypeError('Unknown QR template.');
  }
  if (!Number.isInteger(size) || size < 1 || size > 4096) {
    throw new RangeError('size must be an integer from 1 to 4096 pixels.');
  }
  if (!Number.isFinite(margin) || margin < 0 || margin >= size / 2) {
    throw new RangeError('margin must be non-negative and smaller than half the size.');
  }
  if (!Number.isFinite(logoSize) || logoSize <= 0 || logoSize > 0.34) {
    throw new RangeError('imageOptions.size must be greater than 0 and at most 0.34.');
  }
  if (shape !== 'circle' && shape !== 'square') throw new TypeError('Unknown logo shape.');
  if (!Number.isFinite(badgeSize) || badgeSize <= 0 || badgeSize > MAX_BADGE_SIZE) {
    throw new RangeError('badgeOptions.size must be greater than 0 and at most 112/600.');
  }
  if (!['classic', 'dots', 'blocks', 'dashes'].includes(type)) {
    throw new TypeError('Unknown QR style.');
  }
  checkColor(color);
  checkColor(background);
  checkImage(image);
  if (typeof badge !== 'boolean') checkImage(badge);

  const clipPrefix = image || badge ? `radial-qr-${++nextId}` : '';
  const logoId = `${clipPrefix}-logo`;
  const marks = template === 'square'
    ? drawSquare(data, type, background, image ? { image, size: logoSize, shape, clipId: logoId } : undefined)
    : drawSunflower(data, type, background) +
      (image ? drawImage(image, GRID_CENTER, GRID_CENTER, coordinate(GRID_SIZE * logoSize), logoId, shape) : '');
  const diameter = coordinate(GRID_SIZE * badgeSize);
  const corner = template === 'square' ? GRID_SIZE - diameter / 2 - 12 : 476;
  const squareInset = template === 'square' && badge ? diameter + 24 : 0;
  const symbol = squareInset
    ? `<g transform="translate(${squareInset / 2} 0) scale(${(GRID_SIZE - squareInset) / GRID_SIZE})">${marks}</g>`
    : marks;
  const badgeMarkup = badge ? drawBadge(badge, corner, diameter, background, `${clipPrefix}-badge`) : '';
  const text = drawText(size, options.title, options.description, options.textOptions);
  const scale = (size - margin * 2) / GRID_SIZE;
  const label = template === 'square' ? 'Square QR code' : 'Radial QR code';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${text.height}" viewBox="0 0 ${size} ${text.height}" role="img" aria-label="${label}">` +
    `<rect width="${size}" height="${text.height}" fill="${background}"/>` +
    `<g transform="translate(${margin} ${margin}) scale(${scale})" fill="${color}" color="${color}">` +
    symbol + badgeMarkup + '</g>' + text.markup + '</svg>';
}

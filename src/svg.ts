import type { ResolvedLogo } from './grid.js';
import { drawHalftone } from './halftone.js';
import { getDecodedImage } from './image-data.js';
import { resolvePaint } from './paint.js';
import { applyPreset, templateOf } from './presets.js';
import { drawSquare } from './square.js';
import { drawSunflower } from './sunflower.js';
import { checkColor, coordinate, drawBadge, drawImage, GRID_CENTER, GRID_SIZE } from './svg-elements.js';
import { drawText } from './text.js';
import type {
  FinderStyle, HalftoneOption, HuamaQrOption, QrTemplate, SquareDotStyle, SunflowerDotStyle, SunflowerQrOption,
} from './types.js';

export const BASE64_IMAGE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/;
const MAX_BADGE_SIZE = 112 / GRID_SIZE;
const MAX_LOGO_SIZE = 0.34;

export const DOT_STYLES: { readonly [T in QrTemplate]: readonly string[] } = {
  square: [
    'square', 'rounded', 'extra-rounded', 'classy', 'classy-rounded', 'dots', 'dashes', 'drawing',
  ] satisfies SquareDotStyle[],
  sunflower: ['classic', 'dots', 'blocks', 'dashes', 'classy', 'classy-rounded', 'drawing'] satisfies SunflowerDotStyle[],
  halftone: [],
};
const FINDER_STYLES: readonly string[] = [
  'square', 'rounded', 'extra-rounded', 'classy', 'classy-rounded', 'dot',
] satisfies FinderStyle[];
const LABELS: Record<QrTemplate, string> = {
  square: 'Square QR code',
  sunflower: 'Sunflower QR code',
  halftone: 'Halftone QR code',
};

function checkImage(image: unknown, name: string, allowRemote: boolean) {
  if (typeof image === 'string' && BASE64_IMAGE.test(image)) return;
  if (allowRemote && typeof image === 'string' && image.startsWith('https://')) {
    try {
      const url = new URL(image);
      if (!url.username && !url.password) return;
    } catch {
      // Fall through to the error below.
    }
  }
  throw new TypeError(`${name} must be a base64 PNG, JPEG or WebP data URL${allowRemote ? ' or an HTTPS URL' : ''}.`);
}

function checkRange(value: number, min: number, max: number, message: string) {
  if (!Number.isFinite(value) || value < min || value > max) throw new RangeError(message);
}

function resolveLogo(option: HuamaQrOption, template: QrTemplate, side: number): ResolvedLogo | undefined {
  const {
    size = template === 'sunflower' ? 0.29 : 0.23, shape = 'circle', margin, borderWidth = coordinate(side * 0.012),
    borderColor = '#ffffff', hideBackgroundDots = true, crossOrigin,
  } = option.logoOption ?? {};
  checkRange(size, Number.MIN_VALUE, MAX_LOGO_SIZE, 'logoOption.size must be greater than 0 and at most 0.34.');
  if (margin !== undefined) {
    checkRange(margin, 0, side * 0.08, 'logoOption.margin must be non-negative and at most 8% of the code side.');
  }
  checkRange(borderWidth, 0, side * 0.08, 'logoOption.borderWidth must be non-negative and at most 8% of the code side.');
  checkColor(borderColor);
  if (shape !== 'circle' && shape !== 'square' && shape !== 'rounded') throw new TypeError('Unknown logo shape.');
  if (crossOrigin !== undefined && crossOrigin !== 'anonymous' && crossOrigin !== 'use-credentials') {
    throw new TypeError('Unknown logoOption.crossOrigin value.');
  }
  if (option.image == null) return undefined;
  checkImage(option.image, 'image', true);
  return { image: option.image, size, shape, margin, borderWidth, borderColor, hideBackgroundDots, crossOrigin };
}

function checkHalftone(halftone: HalftoneOption | undefined) {
  if (!halftone) throw new TypeError('Halftone codes need halftoneOption.image.');
  checkImage(halftone.image, 'halftoneOption.image', true);
  const { shape = 'square', opacity = 1, brightness = 1, contrast = 1 } = halftone;
  if (shape !== 'square' && shape !== 'circle') throw new TypeError('halftoneOption.shape must be square or circle.');
  checkRange(opacity, 0, 1, 'halftoneOption.opacity must be between 0 and 1.');
  checkRange(brightness, 0.2, 3, 'halftoneOption.brightness must be between 0.2 and 3.');
  checkRange(contrast, 0.2, 3, 'halftoneOption.contrast must be between 0.2 and 3.');
}

function drawSunflowerSymbol(option: SunflowerQrOption, color: string, id: string, side: number, logo?: ResolvedLogo) {
  const { badge, badgeOption } = option;
  let badgeMarkup = '';
  if (badge) {
    const badgeSize = badgeOption?.size ?? MAX_BADGE_SIZE;
    checkRange(badgeSize, Number.MIN_VALUE, MAX_BADGE_SIZE, 'badgeOption.size must be greater than 0 and at most 112/600.');
    if (typeof badge === 'string') checkImage(badge, 'badge', false);
    const background = option.backgroundOption?.color;
    badgeMarkup = drawBadge(badge, 476, coordinate(GRID_SIZE * badgeSize),
      !background || background === 'transparent' ? '#ffffff' : background, `${id}-badge`);
  }
  const scale = side / GRID_SIZE;
  const logoMarkup = logo
    ? drawImage(logo.image, GRID_CENTER, GRID_CENTER,
      Math.max(1, coordinate(GRID_SIZE * logo.size - (logo.margin ? 2 * logo.margin / scale : 0))),
      `${id}-logo`, logo.shape, logo.crossOrigin, { width: logo.borderWidth / scale, color: logo.borderColor })
    : '';
  return drawSunflower(option, color, id) + logoMarkup + badgeMarkup;
}

let nextId = 0;

/**
 * Render an option to an SVG string. `picture` decides what happens when a halftone
 * picture has not been decoded yet: `require` throws, `skip` draws the code without it.
 */
export function renderQr(rawOption: HuamaQrOption, picture: 'require' | 'skip'): string {
  const option = applyPreset(rawOption);
  const template = templateOf(option);
  if (!Object.hasOwn(LABELS, template)) throw new TypeError('Unknown QR template.');
  if (option.type !== undefined && option.type !== 'canvas' && option.type !== 'svg') {
    throw new TypeError('Unknown preview element.');
  }
  const { size = 600, width = size, height = size, margin = 0 } = option;
  if (![width, height].every((value) => Number.isInteger(value) && value >= 1 && value <= 4096)) {
    throw new RangeError('width and height must be integers from 1 to 4096 pixels.');
  }
  const side = Math.min(width, height) - 2 * margin;
  if (!Number.isFinite(margin) || margin < 0 || side <= 0) {
    throw new RangeError('margin must be non-negative and smaller than half the shortest side.');
  }
  const area = { side, x: (width - side) / 2, y: (height - side) / 2 };

  const dotType = (option.dotOption as { type?: string } | undefined)?.type;
  if (dotType !== undefined && !DOT_STYLES[template].includes(dotType)) {
    throw new TypeError(template === 'halftone'
      ? 'Halftone codes have no dot styles; use halftoneOption.shape.'
      : `Unknown ${template} dot style: ${dotType}.`);
  }
  for (const key of ['cornerFrameOption', 'cornerCenterOption'] as const) {
    const type = option[key]?.type;
    if (type !== undefined && !FINDER_STYLES.includes(type)) throw new TypeError(`Unknown ${key}.type: ${type}.`);
  }
  const round = option.backgroundOption?.round ?? 0;
  checkRange(round, 0, 1, 'backgroundOption.round must be between 0 and 1.');
  // Solid color for parts outside the dot paint (sunflower badge, hand-drawn finders).
  const color = option.dotOption?.color ?? option.dotOption?.gradient?.colorStops?.[0]?.color ?? '#000000';
  checkColor(color);
  const logo = resolveLogo(option, template, side);

  const needsId = logo || option.backgroundOption?.gradient || option.dotOption?.gradient ||
    option.cornerFrameOption?.gradient || option.cornerCenterOption?.gradient ||
    (option.template !== 'square' && option.template !== 'halftone' && option.badge);
  const id = needsId ? `huama-qr-${++nextId}` : 'huama-qr';

  let symbol: string;
  if (option.template === 'square') {
    symbol = drawSquare(option, color, id, area, logo);
  } else if (option.template === 'halftone') {
    checkHalftone(option.halftoneOption);
    const image = getDecodedImage(option.halftoneOption.image);
    if (!image && picture === 'require') {
      throw new Error('The halftone picture has not been decoded yet. In the browser await qr.append() or ' +
        'qr.update(); in Node.js use getRawData() from huama-qr/node.');
    }
    symbol = drawHalftone(option, color, id, area, logo, image);
  } else {
    symbol = drawSunflowerSymbol(option, color, id, side, logo);
  }

  const text = drawText(width, height, option.title, option.description, option.textOption, area.y);
  const background = resolvePaint(option.backgroundOption, 'transparent', `${id}-background`, {
    x: 0, y: 0, width, height: text.height,
  });
  const radius = round > 0 ? coordinate((Math.min(width, text.height) / 2) * round) : 0;
  const corner = radius > 0 ? ` rx="${radius}" ry="${radius}"` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${text.height}" viewBox="0 0 ${width} ${text.height}" role="img" aria-label="${LABELS[template]}">` +
    background.defs + `<rect width="${width}" height="${text.height}" fill="${background.fill}"${corner}/>` +
    `<g transform="translate(${area.x} ${area.y}) scale(${side / GRID_SIZE})" fill="${color}" color="${color}">` +
    symbol + '</g>' + text.markup + '</svg>';
}

/**
 * Render an option to an SVG string synchronously. Halftone codes need their picture
 * decoded first: use the browser class or `getRawData()` from `huama-qr/node`.
 */
export function renderSvg(option: HuamaQrOption): string {
  return renderQr(option, 'require');
}

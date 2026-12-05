import { checkColor, coordinate } from './svg-elements.js';
import type { BackgroundOptions, CornerOptions, RadialQrStyle } from './types.js';

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function resolvePaint(
  options: BackgroundOptions | undefined,
  fallback: string,
  id: string,
  bounds: Bounds,
) {
  const { color = fallback, gradient } = options ?? {};
  checkColor(color);
  if (!gradient) return { fill: color, defs: '' };

  const { x, y, width, height } = bounds;
  const { type, rotation = 0, colorStops } = gradient;
  if ((type !== 'linear' && type !== 'radial') || !Number.isFinite(rotation) || !colorStops?.length) {
    throw new TypeError('A gradient requires a supported type, finite rotation and color stops.');
  }
  const stops = [...colorStops].sort((left, right) => left.offset - right.offset).map(({ color, offset }) => {
    checkColor(color);
    if (!Number.isFinite(offset) || offset < 0 || offset > 1) {
      throw new RangeError('Gradient offsets must be between 0 and 1.');
    }
    return `<stop offset="${offset}" stop-color="${color}"/>`;
  }).join('');

  const centerX = x + width / 2;
  const centerY = y + height / 2;
  let gradientMarkup: string;
  if (type === 'linear') {
    const dx = Math.cos(rotation);
    const dy = Math.sin(rotation);
    const reach = (width * Math.abs(dx) + height * Math.abs(dy)) / 2;
    gradientMarkup = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${coordinate(centerX - dx * reach)}" y1="${coordinate(centerY - dy * reach)}" x2="${coordinate(centerX + dx * reach)}" y2="${coordinate(centerY + dy * reach)}">${stops}</linearGradient>`;
  } else {
    gradientMarkup = `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${centerX}" cy="${centerY}" r="${Math.max(width, height) / 2}">${stops}</radialGradient>`;
  }
  return { fill: `url(#${id})`, defs: `<defs>${gradientMarkup}</defs>` };
}

function outline(x: number, y: number, size: number, type: CornerOptions['type']) {
  const radii: Partial<Record<NonNullable<CornerOptions['type']>, number>> = {
    rounded: size * 0.2,
    'extra-rounded': size * 0.38,
    classy: size * 0.24,
    'classy-rounded': size * 0.35,
  };
  const r = type ? radii[type] ?? 0 : 0;
  if (type === 'dot' || type === 'dots') {
    return `M${x + size / 2} ${y}a${size / 2} ${size / 2} 0 1 1 0 ${size}a${size / 2} ${size / 2} 0 1 1 0 ${-size}z`;
  }
  if (!r) return `M${x} ${y}h${size}v${size}h${-size}z`;

  const endX = x + size;
  const endY = y + size;
  const asymmetric = type === 'classy' || type === 'classy-rounded';
  return `M${x + r} ${y}H${asymmetric ? endX : endX - r}` +
    (asymmetric ? '' : `Q${endX} ${y} ${endX} ${y + r}`) +
    `V${endY - r}Q${endX} ${endY} ${endX - r} ${endY}H${asymmetric ? x : x + r}` +
    (asymmetric ? '' : `Q${x} ${endY} ${x} ${endY - r}`) +
    `V${y + r}Q${x} ${y} ${x + r} ${y}z`;
}

function crispEdges(type: RadialQrStyle | 'dot') {
  return type === 'classic' || type === 'square' || type === 'blocks' || type === 'dashes'
    ? ' shape-rendering="crispEdges"'
    : '';
}

export function drawFinder(
  x: number, y: number, size: number, holeSize: number, coreSize: number,
  frame: CornerOptions | undefined, core: CornerOptions | undefined,
  fallback: string, id: string, defaultType: 'dot' | 'square',
) {
  const framePaint = resolvePaint(frame, fallback, `${id}-frame`, { x, y, width: size, height: size });
  const coreX = x + (size - coreSize) / 2;
  const coreY = y + (size - coreSize) / 2;
  const corePaint = resolvePaint(core, fallback, `${id}-center`, {
    x: coreX, y: coreY, width: coreSize, height: coreSize,
  });
  const frameType = frame?.type ?? defaultType;
  const coreType = core?.type ?? defaultType;
  const holeOffset = (size - holeSize) / 2;
  return framePaint.defs + corePaint.defs +
    `<path fill="${framePaint.fill}" fill-rule="evenodd"${crispEdges(frameType)} d="${outline(x, y, size, frameType)}${outline(x + holeOffset, y + holeOffset, holeSize, frameType)}"/>` +
    `<path fill="${corePaint.fill}"${crispEdges(coreType)} d="${outline(coreX, coreY, coreSize, coreType)}"/>`;
}

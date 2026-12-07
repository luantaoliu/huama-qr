import { checkColor, coordinate } from './svg-elements.js';
import type { FinderOption, FinderStyle, PaintOption } from './types.js';

export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function resolvePaint(
  option: PaintOption | undefined,
  fallback: string,
  id: string,
  bounds: Bounds,
) {
  const { color = fallback, gradient } = option ?? {};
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

function cornerRadius(size: number, type: FinderStyle): number {
  const radii: Partial<Record<FinderStyle, number>> = {
    rounded: size * 0.2,
    'extra-rounded': size * 0.38,
    classy: size * 0.24,
    'classy-rounded': size * 0.35,
  };
  return radii[type] ?? 0;
}

function outline(x: number, y: number, size: number, type: FinderStyle, radiusOverride?: number) {
  if (type === 'dot') {
    return `M${x + size / 2} ${y}a${size / 2} ${size / 2} 0 1 1 0 ${size}a${size / 2} ${size / 2} 0 1 1 0 ${-size}z`;
  }
  const r = coordinate(Math.min(size / 2, Math.max(0, radiusOverride ?? cornerRadius(size, type))));
  if (!r) return `M${x} ${y}h${size}v${size}h${-size}z`;

  const endX = x + size;
  const endY = y + size;
  const asymmetric = type === 'classy' || type === 'classy-rounded';
  return `M${coordinate(x + r)} ${y}H${coordinate(asymmetric ? endX : endX - r)}` +
    (asymmetric ? '' : `Q${endX} ${y} ${endX} ${coordinate(y + r)}`) +
    `V${coordinate(endY - r)}Q${endX} ${endY} ${coordinate(endX - r)} ${endY}H${coordinate(asymmetric ? x : x + r)}` +
    (asymmetric ? '' : `Q${x} ${endY} ${x} ${coordinate(endY - r)}`) +
    `V${coordinate(y + r)}Q${x} ${y} ${coordinate(x + r)} ${y}z`;
}

function crispEdges(type: FinderStyle) {
  return type === 'square' ? ' shape-rendering="crispEdges"' : '';
}

export function drawFinder(
  x: number, y: number, size: number, holeSize: number, coreSize: number,
  frame: FinderOption | undefined, core: FinderOption | undefined,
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
  const outerR = cornerRadius(size, frameType);
  const innerR = outerR > 0 ? Math.max(0, outerR - holeOffset) : undefined;
  return framePaint.defs + corePaint.defs +
    `<path fill="${framePaint.fill}" fill-rule="evenodd"${crispEdges(frameType)} d="${outline(x, y, size, frameType)}${outline(x + holeOffset, y + holeOffset, holeSize, frameType, innerR)}"/>` +
    `<path fill="${corePaint.fill}"${crispEdges(coreType)} d="${outline(coreX, coreY, coreSize, coreType)}"/>`;
}

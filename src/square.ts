import { drawFinder, resolvePaint } from './paint.js';
import { encodeSquare } from './qr-encoder.js';
import { circle, coordinate, drawImage, GRID_CENTER, GRID_SIZE } from './svg-elements.js';
import type { ImageOptions, RadialQrOptions, RadialQrStyle } from './types.js';

const QUIET_ZONE = 4;
const CIRCULAR_INSET = 90;
const CIRCULAR_SIZE = GRID_SIZE - 2 * CIRCULAR_INSET;

interface SquareLogo {
  image: string;
  size: number;
  shape: NonNullable<ImageOptions['shape']>;
  margin?: number;
  hideBackgroundDots?: boolean;
  crossOrigin?: ImageOptions['crossOrigin'];
}

function modulePath(x: number, y: number) {
  return `M${x} ${y}h1v1h-1z`;
}

function moduleOutline(
  x: number, y: number, style: RadialQrStyle,
  hasModule: (column: number, row: number) => boolean,
) {
  const radius = style === 'classy' ? 0.26 : style === 'rounded' ? 0.25 : 0.45;
  const asymmetric = style === 'classy' || style === 'classy-rounded';
  const north = hasModule(x, y - 1);
  const east = hasModule(x + 1, y);
  const south = hasModule(x, y + 1);
  const west = hasModule(x - 1, y);
  const topLeft = north || west ? 0 : radius;
  const topRight = asymmetric || north || east ? 0 : radius;
  const bottomRight = south || east ? 0 : radius;
  const bottomLeft = asymmetric || south || west ? 0 : radius;
  const right = x + 1;
  const bottom = y + 1;

  return `M${x + topLeft} ${y}H${right - topRight}` +
    (topRight ? `Q${right} ${y} ${right} ${y + topRight}` : '') +
    `V${bottom - bottomRight}` +
    (bottomRight ? `Q${right} ${bottom} ${right - bottomRight} ${bottom}` : '') +
    `H${x + bottomLeft}` +
    (bottomLeft ? `Q${x} ${bottom} ${x} ${bottom - bottomLeft}` : '') +
    `V${y + topLeft}` +
    (topLeft ? `Q${x} ${y} ${x + topLeft} ${y}` : '') + 'z';
}

function drawCircleDecoration() {
  const circles: string[] = [];
  for (let y = 18; y < GRID_SIZE; y += 15) {
    for (let x = 18; x < GRID_SIZE; x += 15) {
      if (x >= CIRCULAR_INSET - 6 && x <= GRID_SIZE - CIRCULAR_INSET + 6 &&
          y >= CIRCULAR_INSET - 6 && y <= GRID_SIZE - CIRCULAR_INSET + 6) continue;
      if (Math.hypot(x - GRID_CENTER, y - GRID_CENTER) >= GRID_CENTER - 8) continue;
      if (((19 * x ^ 31 * y ^ x * y) % 13) < 6) continue;
      circles.push(circle(x, y, 4));
    }
  }
  return circles.join('');
}

export function drawSquare(
  options: RadialQrOptions,
  style: RadialQrStyle,
  foreground: string,
  id: string,
  output: { side: number; x: number; y: number },
  logo?: SquareLogo,
): string {
  const { data, qrOptions = {}, dotsOptions, cornersSquareOptions, cornersDotOptions } = options;
  const modules = encodeSquare(data, qrOptions, Boolean(logo));
  const circular = options.shape === 'circle';
  const viewport = circular ? CIRCULAR_SIZE : GRID_SIZE;
  const totalModules = modules.size + QUIET_ZONE * 2;
  const pixelsPerCell = output.side * (viewport / GRID_SIZE) / totalModules;
  const snapToPixels = Boolean(dotsOptions?.roundSize && pixelsPerCell >= 1);
  const cellPixels = snapToPixels ? Math.floor(pixelsPerCell) : pixelsPerCell;
  const outputScale = output.side / GRID_SIZE;
  const cell = cellPixels / outputScale;
  const padding = (output.side - totalModules * cellPixels) / 2 + QUIET_ZONE * cellPixels;
  const offsetX = snapToPixels ? (Math.round(output.x + padding) - output.x) / outputScale : padding / outputScale;
  const offsetY = snapToPixels ? (Math.round(output.y + padding) - output.y) / outputScale : padding / outputScale;
  const center = modules.size / 2;
  const logoSize = logo ? coordinate(modules.size * logo.size) : 0;
  const logoRadius = logoSize / 2 + (logo?.margin === undefined ? 0.45 : logo.margin / cellPixels);
  const customFinder = Boolean(cornersSquareOptions || cornersDotOptions);
  const solidModules = style === 'classic' || style === 'blocks' || style === 'square';

  const paint = resolvePaint(dotsOptions, foreground, `${id}-dots`, {
    x: 0, y: 0, width: modules.size, height: modules.size,
  });
  function inFinder(x: number, y: number) {
    return customFinder && ((y < 7 && (x < 7 || x >= modules.size - 7)) ||
      (x < 7 && y >= modules.size - 7));
  }

  function underLogo(x: number, y: number) {
    if (!logo) return false;
    const dx = Math.max(0, Math.abs(x + 0.5 - center) - 0.5);
    const dy = Math.max(0, Math.abs(y + 0.5 - center) - 0.5);
    return (logo.shape === 'square' ? Math.max(dx, dy) : Math.hypot(dx, dy)) < logoRadius;
  }

  function hasModule(x: number, y: number) {
    if (x < 0 || y < 0 || x >= modules.size || y >= modules.size || !modules.get(y, x) || inFinder(x, y)) {
      return false;
    }
    return Boolean(modules.isReserved(y, x)) || logo?.hideBackgroundDots === false || !underLogo(x, y);
  }

  let squares = '';
  let protectedDark = '';
  let roundedModules = '';
  const shapes: string[] = [];
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (!hasModule(x, y)) continue;

      const reserved = modules.isReserved(y, x);
      if (reserved && underLogo(x, y)) {
        protectedDark += modulePath(x, y);
      } else if (reserved || solidModules) {
        squares += modulePath(x, y);
      } else if (style === 'dots') {
        shapes.push(circle(x + 0.5, y + 0.5, 0.45));
      } else if (style === 'dashes') {
        shapes.push(`<rect x="${x + 0.04}" y="${y + 0.15}" width=".92" height=".7" rx=".31"/>`);
      } else {
        roundedModules += moduleOutline(x, y, style, hasModule);
      }
    }
  }

  // A slightly wider circular core retains the finder ratio on diagonal scan lines.
  const roundCore = cornersDotOptions?.type === 'dot' || cornersDotOptions?.type === 'dots';
  const finders = customFinder
    ? [[0, 0], [modules.size - 7, 0], [0, modules.size - 7]].map(([x, y], index) =>
      drawFinder(x, y, 7, 5, roundCore ? 3.35 : 3, cornersSquareOptions, cornersDotOptions, 'inherit', `${id}-finder-${index}`, 'square'),
    ).join('')
    : '';
  const logoMarkup = logo
    ? drawImage(logo.image, center, center, logoSize, `${id}-logo`, logo.shape, logo.crossOrigin)
    : '';
  return (circular ? drawCircleDecoration() : '') +
    `<g transform="translate(${offsetX} ${offsetY}) scale(${cell})" fill="${paint.fill}">` +
    paint.defs + `<path d="${squares}" shape-rendering="crispEdges"/>` +
    (roundedModules ? `<path d="${roundedModules}"/>` : '') + shapes.join('') + finders + logoMarkup +
    (protectedDark ? `<path d="${protectedDark}" shape-rendering="crispEdges"/>` : '') + '</g>';
}

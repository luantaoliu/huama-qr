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

function drawStylizedModule(x: number, y: number, style: RadialQrStyle) {
  if (style === 'dots') return circle(x + 0.5, y + 0.5, 0.45);
  if (style === 'dashes') return `<rect x="${x + 0.04}" y="${y + 0.15}" width=".92" height=".7" rx=".31"/>`;
  if (style === 'classy' || style === 'classy-rounded') {
    const r = style === 'classy' ? 0.26 : 0.42;
    return `<path d="M${x + r} ${y}h${1 - r}v${1 - r}q0 ${r} ${-r} ${r}h${r - 1}v${r - 1}q0 ${-r} ${r} ${-r}z"/>`;
  }
  return `<rect x="${x}" y="${y}" width="1" height="1" rx="${style === 'extra-rounded' ? 0.45 : 0.25}"/>`;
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
  outputSide: number,
  logo?: SquareLogo,
): string {
  const { data, qrOptions = {}, dotsOptions, cornersSquareOptions, cornersDotOptions } = options;
  const modules = encodeSquare(data, qrOptions, Boolean(logo));
  const circular = options.shape === 'circle';
  const viewport = circular ? CIRCULAR_SIZE : GRID_SIZE;
  const totalModules = modules.size + QUIET_ZONE * 2;
  const pixelsPerCell = outputSide * (viewport / GRID_SIZE) / totalModules;
  const cell = dotsOptions?.roundSize && pixelsPerCell >= 1
    ? Math.floor(pixelsPerCell) / outputSide * GRID_SIZE
    : viewport / totalModules;
  const start = (GRID_SIZE - totalModules * cell) / 2;
  const center = modules.size / 2;
  const logoSize = logo ? coordinate(modules.size * logo.size) : 0;
  const logoRadius = logoSize / 2 + (logo?.margin === undefined ? 0.45 : logo.margin / (cell / GRID_SIZE * outputSide));
  const customFinder = Boolean(cornersSquareOptions || cornersDotOptions);
  const solidModules = style === 'classic' || style === 'blocks' || style === 'square';

  const paint = resolvePaint(dotsOptions, foreground, `${id}-dots`, {
    x: 0, y: 0, width: modules.size, height: modules.size,
  });
  let squares = '';
  let protectedDark = '';
  const shapes: string[] = [];
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (!modules.get(y, x)) continue;
      if (customFinder && ((y < 7 && (x < 7 || x >= modules.size - 7)) ||
          (x < 7 && y >= modules.size - 7))) continue;

      const reserved = modules.isReserved(y, x);
      if (logo) {
        const dx = Math.max(0, Math.abs(x + 0.5 - center) - 0.5);
        const dy = Math.max(0, Math.abs(y + 0.5 - center) - 0.5);
        const covered = (logo.shape === 'square' ? Math.max(dx, dy) : Math.hypot(dx, dy)) < logoRadius;
        if (covered && reserved) {
          protectedDark += modulePath(x, y);
          continue;
        }
        if (covered && logo.hideBackgroundDots !== false) continue;
      }
      if (reserved || solidModules) squares += modulePath(x, y);
      else shapes.push(drawStylizedModule(x, y, style));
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
  const offset = start + QUIET_ZONE * cell;
  return (circular ? drawCircleDecoration() : '') +
    `<g transform="translate(${offset} ${offset}) scale(${cell})" fill="${paint.fill}">` +
    paint.defs + `<path d="${squares}" shape-rendering="crispEdges"/>` + shapes.join('') + finders + logoMarkup +
    (protectedDark ? `<path d="${protectedDark}" shape-rendering="crispEdges"/>` : '') + '</g>';
}

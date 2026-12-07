import { finderOrigins, moduleGrid, type CodeArea, type ResolvedLogo } from './grid.js';
import { drawFinder, resolvePaint } from './paint.js';
import { encodeSquare } from './qr-encoder.js';
import { circle, coordinate } from './svg-elements.js';
import type { SquareDotStyle, SquareQrOption } from './types.js';

function jitter(x: number, y: number, salt: number) {
  const n = Math.sin(x * 12.9898 + y * 78.233 + salt * 37.719) * 43758.5453;
  return (n - Math.floor(n)) * 2 - 1;
}

function drawingModule(x: number, y: number) {
  const j = (s: number, amp = 0.08) => coordinate(jitter(x, y, s) * amp);
  const x0 = coordinate(x + 0.03 + j(1));
  const y0 = coordinate(y + 0.03 + j(2));
  const x1 = coordinate(x + 0.97 + j(3));
  const y1 = coordinate(y + 0.03 + j(4));
  const x2 = coordinate(x + 0.97 + j(5));
  const y2 = coordinate(y + 0.97 + j(6));
  const x3 = coordinate(x + 0.03 + j(7));
  const y3 = coordinate(y + 0.97 + j(8));
  const mx0 = coordinate((x0 + x1) / 2 + j(9, 0.05));
  const my0 = coordinate((y0 + y1) / 2 + j(10, 0.05));
  const mx2 = coordinate((x2 + x3) / 2 + j(11, 0.05));
  const my2 = coordinate((y2 + y3) / 2 + j(12, 0.05));
  return `M${x0} ${y0}Q${mx0} ${my0} ${x1} ${y1}L${x2} ${y2}Q${mx2} ${my2} ${x3} ${y3}Z`;
}

function drawingHatch(x: number, y: number) {
  const j = (s: number, amp = 0.07) => coordinate(jitter(x, y, s) * amp);
  return `M${coordinate(x + 0.08 + j(1))} ${coordinate(y + 0.42 + j(2))}` +
    `L${coordinate(x + 0.42 + j(3))} ${coordinate(y + 0.08 + j(4))}` +
    `M${coordinate(x + 0.08 + j(5))} ${coordinate(y + 0.9 + j(6))}` +
    `L${coordinate(x + 0.9 + j(7))} ${coordinate(y + 0.08 + j(8))}` +
    `M${coordinate(x + 0.56 + j(9))} ${coordinate(y + 0.92 + j(10))}` +
    `L${coordinate(x + 0.92 + j(11))} ${coordinate(y + 0.56 + j(12))}`;
}

function drawingFinder(x: number, y: number) {
  const box = (bx: number, by: number, size: number, salt: number) => {
    const j = (s: number) => coordinate(jitter(bx + s, by + salt, s) * 0.08);
    return `M${coordinate(bx + j(1))} ${coordinate(by + j(2))}L${coordinate(bx + size + j(3))} ${coordinate(by + j(4))}` +
      `L${coordinate(bx + size + j(5))} ${coordinate(by + size + j(6))}L${coordinate(bx + j(7))} ${coordinate(by + size + j(8))}Z`;
  };
  let innerHatch = '';
  for (let dy = 1; dy <= 5; dy++) {
    for (let dx = 1; dx <= 5; dx++) {
      if (dx === 1 || dx === 5 || dy === 1 || dy === 5) innerHatch += drawingHatch(x + dx, y + dy);
    }
  }
  return `<path d="${innerHatch}" fill="none" stroke="currentColor" stroke-width="0.13" stroke-linecap="round" opacity="0.22"/>` +
    `<path d="${box(x + 0.5, y + 0.5, 6, 1)}" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${box(x + 0.44, y + 0.44, 6.12, 9)}" fill="none" stroke="currentColor" stroke-width="0.18" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>` +
    `<path d="${box(x + 2, y + 2, 3, 17)}"/>`;
}

function modulePath(x: number, y: number) {
  return `M${x} ${y}h1v1h-1z`;
}

/** A module outline that only rounds corners not joined to a neighbour. */
function moduleOutline(
  x: number, y: number, style: SquareDotStyle,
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

export function drawSquare(
  option: SquareQrOption,
  foreground: string,
  id: string,
  area: CodeArea,
  logo?: ResolvedLogo,
): string {
  const { data, qrOption = {}, dotOption = {}, cornerFrameOption, cornerCenterOption } = option;
  const style = dotOption.type ?? 'square';
  const modules = encodeSquare(data, qrOption, logo ? 'H' : 'M');
  const grid = moduleGrid(modules.size, area, Boolean(dotOption.snapPixels), logo);
  const drawingFinders = style === 'drawing' && !cornerFrameOption && !cornerCenterOption;
  const paint = resolvePaint(dotOption, foreground, `${id}-dots`, {
    x: 0, y: 0, width: modules.size, height: modules.size,
  });

  function hasModule(x: number, y: number) {
    if (x < 0 || y < 0 || x >= modules.size || y >= modules.size || !modules.get(y, x) || grid.inFinder(x, y)) {
      return false;
    }
    return Boolean(modules.isReserved(y, x)) || logo?.hideBackgroundDots === false || !grid.underLogo(x, y);
  }

  let squares = '';
  let protectedDark = '';
  let rounded = '';
  let drawing = '';
  let hatch = '';
  const shapes: string[] = [];
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      if (!hasModule(x, y)) {
        if (style === 'drawing' && !grid.inFinder(x, y) && !grid.underLogo(x, y)) hatch += drawingHatch(x, y);
        continue;
      }
      const reserved = modules.isReserved(y, x);
      if (reserved && grid.underLogo(x, y)) {
        protectedDark += modulePath(x, y);
      } else if (style === 'drawing') {
        drawing += drawingModule(x, y);
      } else if (reserved || style === 'square') {
        squares += modulePath(x, y);
      } else if (style === 'dots') {
        shapes.push(circle(x + 0.5, y + 0.5, 0.45));
      } else if (style === 'dashes') {
        shapes.push(`<rect x="${x + 0.04}" y="${y + 0.15}" width=".92" height=".7" rx=".31"/>`);
      } else {
        rounded += moduleOutline(x, y, style, hasModule);
      }
    }
  }

  // A slightly wider circular core keeps the 1:1:3:1:1 finder ratio on diagonal scan lines.
  const roundCore = cornerCenterOption?.type === 'dot';
  const finders = finderOrigins(modules.size).map(([x, y], index) => drawingFinders
    ? drawingFinder(x, y)
    : drawFinder(x, y, 7, 5, roundCore ? 3.35 : 3, cornerFrameOption, cornerCenterOption, 'inherit', `${id}-finder-${index}`, 'square'),
  ).join('');
  const drawingMarkup = (hatch
    ? `<path d="${hatch}" fill="none" stroke="${paint.fill}" stroke-width="0.13" stroke-linecap="round" opacity="0.22"/>`
    : '') + (drawing
    ? `<path d="${drawing}" stroke="${paint.fill}" stroke-width="0.08" stroke-linejoin="round" stroke-linecap="round"/>`
    : '');

  return `<g transform="${grid.transform}" fill="${paint.fill}">` + paint.defs +
    (squares ? `<path d="${squares}" shape-rendering="crispEdges"/>` : '') +
    (rounded ? `<path d="${rounded}"/>` : '') + drawingMarkup + shapes.join('') + finders + grid.logo(id) +
    (protectedDark ? `<path d="${protectedDark}" shape-rendering="crispEdges"/>` : '') + '</g>';
}

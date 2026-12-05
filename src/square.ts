import QRCode from 'qrcode';

import { circle, coordinate, drawImage, GRID_SIZE } from './svg-elements.js';
import type { ImageShape, RadialQrStyle } from './types.js';

const QUIET_ZONE = 4;

interface SquareLogo {
  image: string;
  size: number;
  shape: ImageShape;
  clipId: string;
}

function modulePath(x: number, y: number) {
  return `M${x} ${y}h1v1h-1z`;
}

export function drawSquare(
  data: string,
  style: RadialQrStyle,
  background: string,
  logo?: SquareLogo,
): string {
  if (typeof data !== 'string' || !data.trim()) {
    throw new TypeError('Square QR data must be non-empty text.');
  }
  const { modules } = QRCode.create(data, { errorCorrectionLevel: logo ? 'H' : 'M' });
  const center = modules.size / 2;
  const logoSize = logo ? coordinate(modules.size * logo.size) : 0;
  const logoPadding = 0.45;
  const logoRadius = logoSize / 2 + logoPadding;

  let squares = '';
  let protectedLight = '';
  let protectedDark = '';
  const shapes: string[] = [];
  for (let y = 0; y < modules.size; y++) {
    for (let x = 0; x < modules.size; x++) {
      const dark = modules.get(y, x);
      const reserved = modules.isReserved(y, x);
      // Redraw function modules over a large logo if its backing overlaps them.
      if (logo && reserved && Math.abs(x + 0.5 - center) < logoRadius + 0.5 &&
          Math.abs(y + 0.5 - center) < logoRadius + 0.5) {
        if (dark) protectedDark += modulePath(x, y);
        else protectedLight += modulePath(x, y);
      }
      if (!dark) continue;

      if (reserved || style === 'classic' || style === 'blocks') {
        squares += modulePath(x, y);
      } else if (style === 'dots') {
        shapes.push(circle(x + 0.5, y + 0.5, 0.45));
      } else {
        shapes.push(`<rect x="${x + 0.04}" y="${y + 0.15}" width=".92" height=".7" rx=".31"/>`);
      }
    }
  }

  const logoMarkup = logo
    ? drawImage(logo.image, center, center, logoSize, logo.clipId, logo.shape, {
      color: background, padding: logoPadding,
    })
    : '';
  const scale = GRID_SIZE / (modules.size + QUIET_ZONE * 2);
  return `<g transform="scale(${scale}) translate(${QUIET_ZONE} ${QUIET_ZONE})">` +
    `<path d="${squares}" shape-rendering="crispEdges"/>` + shapes.join('') + logoMarkup +
    (protectedLight ? `<path d="${protectedLight}" fill="${background}" shape-rendering="crispEdges"/>` : '') +
    (protectedDark ? `<path d="${protectedDark}" shape-rendering="crispEdges"/>` : '') + '</g>';
}

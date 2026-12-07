import { finderOrigins, moduleGrid, type CodeArea, type ResolvedLogo } from './grid.js';
import type { RgbaImage } from './image-data.js';
import { drawFinder, resolvePaint } from './paint.js';
import { encodeSquare } from './qr-encoder.js';
import { coordinate } from './svg-elements.js';
import type { HalftoneQrOption } from './types.js';

/** Dots per module side: the center dot carries data, the other eight show the picture. */
const DOTS = 3;

const clamp = (value: number) => Math.min(255, Math.max(0, value));

/**
 * Center-crop `image` to a square, scale it to `size` × `size` and Floyd–Steinberg dither it.
 * Transparent pixels count as light. Returns 1 for a dark dot, row-major.
 */
export function ditherImage(image: RgbaImage, size: number, brightness = 1.25, contrast = 1.15): Uint8Array {
  const { width, height, data } = image;
  const crop = Math.min(width, height);
  const left = (width - crop) / 2;
  const top = (height - crop) / 2;
  const step = crop / size;
  const gray = new Float32Array(size * size);

  for (let row = 0; row < size; row++) {
    const y0 = Math.min(height - 1, Math.floor(top + row * step));
    const y1 = Math.min(height, Math.max(y0 + 1, Math.floor(top + (row + 1) * step)));
    for (let column = 0; column < size; column++) {
      const x0 = Math.min(width - 1, Math.floor(left + column * step));
      const x1 = Math.min(width, Math.max(x0 + 1, Math.floor(left + (column + 1) * step)));
      let sum = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const index = (y * width + x) * 4;
          const alpha = data[index + 3] / 255;
          const luma = data[index] * 0.299 + data[index + 1] * 0.587 + data[index + 2] * 0.114;
          sum += luma * alpha + 255 * (1 - alpha);
        }
      }
      const mean = sum / ((y1 - y0) * (x1 - x0));
      gray[row * size + column] = clamp((clamp(mean * brightness) - 127.5) * contrast + 127.5);
    }
  }

  const dots = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = y * size + x;
      const dark = gray[index] < 127.5;
      const error = gray[index] - (dark ? 0 : 255);
      dots[index] = dark ? 1 : 0;
      if (x + 1 < size) gray[index + 1] += error * 7 / 16;
      if (y + 1 < size) {
        if (x > 0) gray[index + size - 1] += error * 3 / 16;
        gray[index + size] += error * 5 / 16;
        if (x + 1 < size) gray[index + size + 1] += error / 16;
      }
    }
  }
  return dots;
}

/** Horizontal runs of set cells as one crisp path. */
function runPath(cells: Uint8Array, size: number) {
  let path = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!cells[y * size + x]) continue;
      let end = x + 1;
      while (end < size && cells[y * size + end]) end++;
      path += `M${x} ${y}h${end - x}v1h${x - end}z`;
      x = end;
    }
  }
  return path;
}

function circlePath(cells: Uint8Array, size: number) {
  const radius = 0.48;
  let path = '';
  for (let index = 0; index < cells.length; index++) {
    if (!cells[index]) continue;
    const x = index % size;
    const y = (index - x) / size;
    path += `M${coordinate(x + 0.5 - radius)} ${y + 0.5}a${radius} ${radius} 0 1 0 ${radius * 2} 0a${radius} ${radius} 0 1 0 ${-radius * 2} 0`;
  }
  return path;
}

/**
 * Draw a halftone code. Without `picture` (still decoding) only the data dots,
 * function patterns and finders are drawn.
 */
export function drawHalftone(
  option: HalftoneQrOption,
  foreground: string,
  id: string,
  area: CodeArea,
  logo: ResolvedLogo | undefined,
  picture: RgbaImage | undefined,
): string {
  const { data, qrOption = {}, dotOption, cornerFrameOption, cornerCenterOption, halftoneOption } = option;
  const { shape = 'square', opacity = 1, brightness, contrast } = halftoneOption;
  const modules = encodeSquare(data, qrOption, 'H');
  const count = modules.size;
  const size = count * DOTS;
  const grid = moduleGrid(count, area, false, logo);
  const pictureDots = picture ? ditherImage(picture, size, brightness, contrast) : undefined;

  // Function patterns stay whole modules; data modules shrink to their center dot.
  const solid = new Uint8Array(size * size);
  const dataLayer = new Uint8Array(size * size);
  const pictureLayer = new Uint8Array(size * size);
  for (let y = 0; y < count; y++) {
    for (let x = 0; x < count; x++) {
      if (grid.inFinder(x, y, 1)) continue;
      const dark = modules.get(y, x);
      if (modules.isReserved(y, x)) {
        if (!dark) continue;
        for (let dy = 0; dy < DOTS; dy++) solid.fill(1, (y * DOTS + dy) * size + x * DOTS, (y * DOTS + dy) * size + x * DOTS + DOTS);
        continue;
      }
      if (grid.underLogo(x, y) && logo?.hideBackgroundDots !== false) continue;
      if (dark) dataLayer[(y * DOTS + 1) * size + x * DOTS + 1] = 1;
      if (!pictureDots) continue;
      for (let dy = 0; dy < DOTS; dy++) {
        for (let dx = 0; dx < DOTS; dx++) {
          const index = (y * DOTS + dy) * size + x * DOTS + dx;
          if ((dx !== 1 || dy !== 1) && pictureDots[index]) pictureLayer[index] = 1;
        }
      }
    }
  }

  const dots = shape === 'circle' ? circlePath : runPath;
  const crisp = shape === 'circle' ? '' : ' shape-rendering="crispEdges"';
  const paint = resolvePaint(dotOption, foreground, `${id}-dots`, { x: 0, y: 0, width: size, height: size });
  const pictureMarkup = pictureDots
    ? `<path d="${dots(pictureLayer, size)}"${crisp}${opacity < 1 ? ` opacity="${coordinate(opacity)}"` : ''}/>`
    : '';
  const roundCore = cornerCenterOption?.type === 'dot';
  const finders = finderOrigins(count).map(([x, y], index) => drawFinder(
    x * DOTS, y * DOTS, 7 * DOTS, 5 * DOTS, (roundCore ? 3.35 : 3) * DOTS,
    cornerFrameOption, cornerCenterOption, 'inherit', `${id}-finder-${index}`, 'square',
  )).join('');
  const logoMarkup = logo ? `<g transform="scale(${DOTS})">${grid.logo(id)}</g>` : '';
  const solidPath = runPath(solid, size);

  return `<g transform="translate(${grid.x} ${grid.y}) scale(${grid.cell / DOTS})" fill="${paint.fill}">` + paint.defs +
    pictureMarkup + `<path d="${dots(dataLayer, size)}"${crisp}/>` + finders + logoMarkup +
    (solidPath ? `<path d="${solidPath}" shape-rendering="crispEdges"/>` : '') + '</g>';
}

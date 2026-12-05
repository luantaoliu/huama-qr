import { encodeRadialUrl, FINDER_RAYS } from './encode.js';
import { circle, coordinate, GRID_SIZE, GRID_CENTER } from './svg-elements.js';
import type { RadialQrStyle } from './types.js';

const CELL = GRID_SIZE / 54;

function point(ray: number, step: number) {
  const angle = ray * Math.PI / 36;
  const radius = (step + 10.5) * CELL;
  return [
    coordinate(GRID_CENTER - Math.cos(angle) * radius),
    coordinate(GRID_CENTER - Math.sin(angle) * radius),
  ];
}

function drawRun(marks: string[], ray: number, start: number, end: number) {
  const [x, y] = point(ray, start);
  if (start === end) {
    marks.push(circle(x, y, 5.42));
    return;
  }
  const [endX, endY] = point(ray, end);
  marks.push(`<path d="M${x} ${y}L${endX} ${endY}" stroke="currentColor" stroke-width="10.83" stroke-linecap="round"/>`);
}

function drawCells(cells: number[], ray: number, style: RadialQrStyle) {
  const marks: string[] = [];
  let runStart = -1;
  for (let step = 0; step <= cells.length; step++) {
    if (style === 'classic') {
      if (cells[step] && runStart < 0) runStart = step;
      if (!cells[step] && runStart >= 0) {
        drawRun(marks, ray, runStart, step - 1);
        runStart = -1;
      }
      continue;
    }
    if (!cells[step]) continue;

    const [x, y] = point(ray, step);
    if (style === 'dots') {
      marks.push(circle(x, y, 4.65));
    } else {
      const radius = style === 'blocks' ? 0 : 3.25;
      const height = style === 'blocks' ? 8.7 : 6.5;
      marks.push(`<rect x="-4.35" y="${-height / 2}" width="8.7" height="${height}" rx="${radius}" transform="translate(${x} ${y}) rotate(${ray * 5})"/>`);
    }
  }
  return marks.join('');
}

export function drawSunflower(data: string, type: RadialQrStyle, background: string): string {
  const rays = encodeRadialUrl(data);
  const marks = rays.map((cells, ray) => drawCells(cells, ray, type)).join('');
  const finders = FINDER_RAYS.map((ray) => {
    const [x, y] = point(ray, 12);
    return circle(x, y, 27.78) + circle(x, y, 18.89, background) + circle(x, y, 5.56);
  }).join('');
  return marks + finders;
}

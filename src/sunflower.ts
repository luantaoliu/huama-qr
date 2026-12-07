import { encodeRadialUrl, FINDER_RAYS } from './encode.js';
import { drawFinder, resolvePaint } from './paint.js';
import { circle, coordinate, GRID_SIZE, GRID_CENTER } from './svg-elements.js';
import type { SunflowerDotStyle, SunflowerQrOption } from './types.js';

const CELL = GRID_SIZE / 54;

function point(ray: number, step: number) {
  const angle = ray * Math.PI / 36;
  const radius = (step + 10.5) * CELL;
  return [
    coordinate(GRID_CENTER - Math.cos(angle) * radius),
    coordinate(GRID_CENTER - Math.sin(angle) * radius),
  ];
}

function drawRun(marks: string[], ray: number, start: number, end: number, paint: string) {
  const [x, y] = point(ray, start);
  if (start === end) {
    marks.push(circle(x, y, 5.42));
    return;
  }
  const [endX, endY] = point(ray, end);
  marks.push(`<path d="M${x} ${y}L${endX} ${endY}" stroke="${paint}" stroke-width="10.83" stroke-linecap="round"/>`);
}

function drawCells(cells: number[], ray: number, style: SunflowerDotStyle, paint: string) {
  const marks: string[] = [];
  let runStart = -1;
  for (let step = 0; step <= cells.length; step++) {
    if (style === 'classic') {
      if (cells[step] && runStart < 0) runStart = step;
      if (!cells[step] && runStart >= 0) {
        drawRun(marks, ray, runStart, step - 1, paint);
        runStart = -1;
      }
      continue;
    }
    if (!cells[step]) continue;

    const [x, y] = point(ray, step);
    if (style === 'dots') {
      marks.push(circle(x, y, 4.65));
    } else if (style === 'drawing') {
      const jx = coordinate(Math.sin(ray * 13.7 + step * 7.3) * 1.4);
      const jy = coordinate(Math.cos(ray * 9.1 + step * 11.9) * 1.4);
      const r = coordinate(4.4 + Math.sin(ray + step) * 0.7);
      marks.push(circle(coordinate(x + jx), coordinate(y + jy), r));
    } else {
      const radius = style === 'blocks' ? 0 : style === 'classy' ? 1.2 : 3.25;
      const height = style === 'dashes' ? 6.5 : 8.7;
      marks.push(`<rect x="-4.35" y="${-height / 2}" width="8.7" height="${height}" rx="${radius}" transform="translate(${x} ${y}) rotate(${ray * 5})"/>`);
    }
  }
  return marks.join('');
}

export function drawSunflower(option: SunflowerQrOption, foreground: string, id: string): string {
  const { data, dotOption = {}, cornerFrameOption, cornerCenterOption, badge } = option;
  const type = dotOption.type ?? 'classic';
  const paint = resolvePaint(dotOption, foreground, `${id}-dots`, {
    x: 0, y: 0, width: GRID_SIZE, height: GRID_SIZE,
  });
  const rays = encodeRadialUrl(data, Boolean(badge));
  const marks = rays.map((cells, ray) => drawCells(cells, ray, type, paint.fill)).join('');
  const finders = FINDER_RAYS.map((ray) => {
    const [x, y] = point(ray, 12);
    return drawFinder(x - 27.78, y - 27.78, 55.56, 37.78, 11.12,
      cornerFrameOption, cornerCenterOption, 'inherit', `${id}-finder-${ray}`, 'dot');
  }).join('');
  return paint.defs + `<g fill="${paint.fill}">${marks}${finders}</g>`;
}

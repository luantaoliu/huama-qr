import { coordinate, drawImage, GRID_SIZE } from './svg-elements.js';
import type { ImageShape, LogoOption } from './types.js';

/** A center logo after defaults and validation. */
export interface ResolvedLogo {
  image: string;
  /** Fraction of the code side. */
  size: number;
  shape: ImageShape;
  /** Extra clear space in output pixels. */
  margin?: number;
  borderWidth: number;
  borderColor: string;
  hideBackgroundDots: boolean;
  crossOrigin?: LogoOption['crossOrigin'];
}

export interface CodeArea {
  /** Side of the square code area in output pixels. */
  side: number;
  x: number;
  y: number;
}

/** Placement of a standard QR module matrix inside the 600-unit symbol space. */
export interface ModuleGrid {
  count: number;
  /** Output pixels per module. */
  cellPixels: number;
  /** Top-left corner of the matrix in symbol units. */
  x: number;
  y: number;
  /** Module size in symbol units. */
  cell: number;
  /** `<g transform>` mapping module units into symbol space. */
  transform: string;
  /** True for the three 7×7 finders, grown by `pad` modules. */
  inFinder(x: number, y: number, pad?: number): boolean;
  /** True when the module touches the logo's clear area. */
  underLogo(x: number, y: number): boolean;
  /** Logo markup in module units, or ''. */
  logo(id: string): string;
}

export function moduleGrid(count: number, area: CodeArea, snap: boolean, logo?: ResolvedLogo): ModuleGrid {
  const pixelsPerCell = area.side / count;
  const snapToPixels = snap && pixelsPerCell >= 1;
  const cellPixels = snapToPixels ? Math.floor(pixelsPerCell) : pixelsPerCell;
  const outputScale = area.side / GRID_SIZE;
  const padding = (area.side - count * cellPixels) / 2;
  const offsetX = snapToPixels ? Math.round(area.x + padding) - area.x : padding;
  const offsetY = snapToPixels ? Math.round(area.y + padding) - area.y : padding;
  const center = count / 2;
  const logoSize = logo ? coordinate(count * logo.size) : 0;
  const logoRadius = logo ? logoSize / 2 + (logo.margin === undefined ? 0.45 : logo.margin / cellPixels) : 0;

  const x = offsetX / outputScale;
  const y = offsetY / outputScale;
  const cell = cellPixels / outputScale;

  return {
    count,
    cellPixels,
    x,
    y,
    cell,
    transform: `translate(${x} ${y}) scale(${cell})`,
    inFinder(x, y, pad = 0) {
      const size = 7 + pad;
      return (y < size && (x < size || x >= count - size)) || (x < size && y >= count - size);
    },
    underLogo(x, y) {
      if (!logo) return false;
      const dx = Math.max(0, Math.abs(x + 0.5 - center) - 0.5);
      const dy = Math.max(0, Math.abs(y + 0.5 - center) - 0.5);
      return (logo.shape === 'circle' ? Math.hypot(dx, dy) : Math.max(dx, dy)) < logoRadius;
    },
    logo(id) {
      if (!logo) return '';
      return drawImage(logo.image, center, center, logoSize, `${id}-logo`, logo.shape, logo.crossOrigin, {
        width: logo.borderWidth / cellPixels,
        color: logo.borderColor,
      });
    },
  };
}

/** Top-left corners of the three finders. */
export function finderOrigins(count: number): [number, number][] {
  return [[0, 0], [count - 7, 0], [0, count - 7]];
}

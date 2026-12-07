import { checkColor, coordinate, escapeXml } from './svg-elements.js';
import type { TextOption } from './types.js';

const DEFAULT_FONT_FAMILY =
  'PingFang SC, Microsoft YaHei, Noto Sans CJK SC, Noto Sans SC, WenQuanYi Micro Hei, Source Han Sans SC, Arial, sans-serif';
const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

function graphemeWidth(value: string) {
  if (/^\s$/.test(value)) return 0.4;
  if (/^[MW@%]$/.test(value)) return 1;
  if (/^[A-Z]$/.test(value)) return 0.8;
  return /^[\p{ASCII}]$/u.test(value) ? 0.7 : 1.1;
}

function wrapText(value: string, capacity: number) {
  const lines: string[] = [];

  for (const paragraph of value.trim().split(/\r\n?|\n/)) {
    let line = '';
    let width = 0;
    for (const word of paragraph.trim().split(/\s+/)) {
      const characters = [...graphemes.segment(word)].map(({ segment }) => segment);
      const wordWidth = characters.reduce((total, character) => total + graphemeWidth(character), 0);
      if (line && width + wordWidth + 0.4 > capacity) {
        lines.push(line);
        line = '';
        width = 0;
      }
      if (line) {
        line += ' ';
        width += 0.4;
      }
      for (const character of characters) {
        const nextWidth = graphemeWidth(character);
        if (line && width + nextWidth > capacity) {
          lines.push(line);
          line = '';
          width = 0;
        }
        line += character;
        width += nextWidth;
      }
    }
    lines.push(line);
  }

  return lines;
}

export interface ResolvedTextOption {
  titleSize: number;
  descriptionSize: number;
  titleColor: string;
  descriptionColor: string;
  marginTop: number;
  gap: number;
  /** The custom family first, then system fallbacks. */
  fontFamily: string;
}

/** Fill in caption defaults for a code `width` pixels wide and validate them. */
export function resolveTextOption(width: number, option: TextOption = {}): ResolvedTextOption {
  const {
    titleSize = width * 0.065,
    descriptionSize = width * 0.05,
    titleColor = '#171717',
    descriptionColor = '#454545',
    marginTop = 8,
    gap = 4,
    fontFamily,
  } = option;
  if (!Number.isFinite(marginTop) || marginTop < -width * 0.15 || marginTop > width * 0.3) {
    throw new RangeError('textOption.marginTop must be between -15% and 30% of width.');
  }
  if (!Number.isFinite(gap) || gap < 0 || gap > width * 0.2) {
    throw new RangeError('textOption.gap must be non-negative and at most 20% of width.');
  }
  for (const fontSize of [titleSize, descriptionSize]) {
    if (!Number.isFinite(fontSize) || fontSize <= 0 || fontSize > width * 0.4) {
      throw new RangeError('Font size must be greater than zero and at most 40% of width.');
    }
  }
  checkColor(titleColor);
  checkColor(descriptionColor);
  return {
    titleSize, descriptionSize, titleColor, descriptionColor, marginTop, gap,
    fontFamily: fontFamily?.trim() ? `${fontFamily.trim()}, ${DEFAULT_FONT_FAMILY}` : DEFAULT_FONT_FAMILY,
  };
}

export function drawText(
  width: number,
  codeHeight: number,
  title?: string | null,
  description?: string | null,
  option: TextOption = {},
  codeMargin = 0,
) {
  const text = resolveTextOption(width, option);
  if (!title?.trim() && !description?.trim()) return { markup: '', height: codeHeight };

  const sections = [
    { value: title, fontSize: text.titleSize, color: text.titleColor, weight: 700 },
    { value: description, fontSize: text.descriptionSize, color: text.descriptionColor, weight: 400 },
  ];
  const markup: string[] = [];
  let top = codeHeight - codeMargin + text.marginTop;
  let renderedSections = 0;
  for (const { value, fontSize, color, weight } of sections) {
    if (!value?.trim()) continue;
    if (renderedSections > 0) top += text.gap;
    const lines = wrapText(value, width * 0.86 / fontSize);
    markup.push(`<text x="${width / 2}" text-anchor="middle" font-family="${escapeXml(text.fontFamily)}" font-size="${fontSize}" font-weight="${weight}" fill="${color}">` +
      lines.map((line, index) =>
        `<tspan x="${width / 2}" y="${coordinate(top + fontSize * (0.9 + index * 1.25))}">${escapeXml(line)}</tspan>`,
      ).join('') + '</text>');
    top += fontSize * (0.1 + lines.length * 1.25);
    renderedSections++;
  }
  return { markup: markup.join(''), height: Math.ceil(Math.max(codeHeight, top + Math.max(codeMargin, width * 0.03))) };
}

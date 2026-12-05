import { checkColor, coordinate, escapeXml } from './svg-elements.js';
import type { TextOptions } from './types.js';

const FONT_FAMILY = 'Arial, Noto Sans CJK SC, Noto Sans SC, PingFang SC, sans-serif';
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

export function drawText(
  width: number,
  codeHeight: number,
  title?: string | null,
  description?: string | null,
  options: TextOptions = {},
) {
  if (!title?.trim() && !description?.trim()) return { markup: '', height: codeHeight };

  const {
    titleSize = width * 0.065,
    descriptionSize = width * 0.05,
    titleColor = '#171717',
    descriptionColor = '#454545',
    fontFamily = FONT_FAMILY,
  } = options;
  const sections = [
    { value: title, fontSize: titleSize, color: titleColor, weight: 700 },
    { value: description, fontSize: descriptionSize, color: descriptionColor, weight: 400 },
  ];
  const markup: string[] = [];
  let top = codeHeight + width * 0.025;
  for (const { value, fontSize, color, weight } of sections) {
    if (!value?.trim()) continue;
    if (!Number.isFinite(fontSize) || fontSize <= 0 || fontSize > width * 0.4) {
      throw new RangeError('Font size must be greater than zero and at most 40% of size.');
    }
    checkColor(color);
    const lines = wrapText(value, width * 0.86 / fontSize);
    markup.push(`<text x="${width / 2}" text-anchor="middle" font-family="${escapeXml(fontFamily)}" font-size="${fontSize}" font-weight="${weight}" fill="${color}">` +
      lines.map((line, index) =>
        `<tspan x="${width / 2}" y="${coordinate(top + fontSize * (1 + index * 1.3))}">${escapeXml(line)}</tspan>`,
      ).join('') + '</text>');
    top += fontSize * (0.15 + lines.length * 1.3) + width * 0.015;
  }
  return { markup: markup.join(''), height: Math.ceil(top + width * 0.02) };
}

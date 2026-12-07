import { Buffer } from 'node:buffer';

import { loadImage, MAX_DECODED_SIDE, type RgbaImage } from './image-data.js';
import { resolvePaint } from './paint.js';
import { applyPreset } from './presets.js';
import { renderSvg } from './svg.js';
import { coordinate, escapeXml } from './svg-elements.js';
import { resolveTextOption } from './text.js';
import type { FileExtension, HuamaQrOption } from './types.js';

export type * from './types.js';
export type {
  HalftonePresetStyle, QrPreset, QrPresets, SquarePresetStyle, SunflowerPresetStyle,
} from './presets.js';
export type { MailtoPayloadOption, VCardPayloadOption, WifiPayloadOption } from './payloads.js';
export { mailtoPayload, smsPayload, telPayload, vcardPayload, wifiPayload } from './payloads.js';
export { applyPreset, QR_PRESETS } from './presets.js';
export { renderSvg } from './svg.js';

export interface NodeRenderOption {
  /** Path to a local TTF/OTF font file used when rasterizing captions in Node.js. */
  fontFile?: string;
}

const BASE64_IMAGE = /^data:image\/(?:png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/;

async function loadSharp() {
  return (await import('sharp')).default;
}

async function decodeWithSharp(source: string): Promise<RgbaImage> {
  const match = BASE64_IMAGE.exec(source);
  if (!match) throw new TypeError('On Node.js, halftoneOption.image must be a base64 PNG, JPEG or WebP data URL.');
  const sharp = await loadSharp();
  const { data, info } = await sharp(Buffer.from(match[1], 'base64'))
    .rotate()
    .resize(MAX_DECODED_SIDE, MAX_DECODED_SIDE, { fit: 'inside', withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  return { width: info.width, height: info.height, data };
}

/** Decode the halftone picture (if any) so `renderSvg()` can draw it. */
export async function loadPicture(option: HuamaQrOption): Promise<void> {
  if (option.template === 'halftone' && typeof option.halftoneOption?.image === 'string') {
    await loadImage(option.halftoneOption.image, decodeWithSharp);
  }
}

/** Rasterize captions with sharp's text renderer so a bundled font file is used. */
async function renderWithFontFile(option: HuamaQrOption, fontFile: string): Promise<Buffer> {
  const sharp = await loadSharp();
  const { size = 600, width = size, height = size, margin = 0, title, description, textOption } = option;
  const text = resolveTextOption(width, textOption);
  const side = Math.min(width, height) - 2 * margin;
  const bottomInset = (height - side) / 2;
  const family = textOption?.fontFamily?.trim().split(',')[0]?.trim() || 'sans-serif';
  const textWidth = Math.max(1, Math.round(width * 0.86));

  const renderCaption = (value: string, fontSize: number, color: string, bold: boolean) => sharp({
    text: {
      text: `<span foreground="${escapeXml(color)}">${escapeXml(value.trim())}</span>`,
      font: `${family}${bold ? ' Bold' : ''} ${Math.round(fontSize)}`,
      fontfile: fontFile,
      width: textWidth,
      align: 'centre',
      wrap: 'word-char',
      rgba: true,
    },
  }).png().toBuffer({ resolveWithObject: true });

  const codeOnlySvg = renderSvg({
    ...option,
    title: null,
    description: null,
    backgroundOption: { color: 'transparent' },
  });
  const [code, titleLayer, descriptionLayer] = await Promise.all([
    sharp(Buffer.from(codeOnlySvg)).png().toBuffer(),
    title?.trim() ? renderCaption(title, text.titleSize, text.titleColor, true) : undefined,
    description?.trim() ? renderCaption(description, text.descriptionSize, text.descriptionColor, false) : undefined,
  ]);

  let top = Math.max(0, Math.round(height - bottomInset + text.marginTop));
  const layers: { input: Buffer; top: number; left: number }[] = [{ input: code, top: 0, left: 0 }];
  for (const layer of [titleLayer, descriptionLayer]) {
    if (!layer) continue;
    if (layers.length > 1) top += Math.round(text.gap);
    layers.push({ input: layer.data, top, left: Math.floor((width - layer.info.width) / 2) });
    top += layer.info.height;
  }
  const totalHeight = Math.ceil(Math.max(height, top + Math.max(bottomInset, width * 0.03)));

  const round = option.backgroundOption?.round ?? 0;
  if (!Number.isFinite(round) || round < 0 || round > 1) {
    throw new RangeError('backgroundOption.round must be between 0 and 1.');
  }
  const background = resolvePaint(option.backgroundOption, 'transparent', 'node-background', {
    x: 0, y: 0, width, height: totalHeight,
  });
  const radius = round > 0 ? coordinate((Math.min(width, totalHeight) / 2) * round) : 0;
  const corner = radius > 0 ? ` rx="${radius}" ry="${radius}"` : '';
  const backgroundSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${totalHeight}" viewBox="0 0 ${width} ${totalHeight}">` +
    background.defs + `<rect width="${width}" height="${totalHeight}" fill="${background.fill}"${corner}/></svg>`;

  return sharp(Buffer.from(backgroundSvg)).composite(layers).png().toBuffer();
}

/**
 * Render to an SVG or PNG buffer. Halftone pictures are decoded first; a transparent
 * background stays transparent in the PNG.
 */
export async function getRawData(
  rawOption: HuamaQrOption,
  extension: FileExtension = 'svg',
  nodeOption?: NodeRenderOption,
): Promise<Buffer> {
  if (extension !== 'svg' && extension !== 'png') throw new TypeError('Unsupported file extension; use svg or png.');
  const option = applyPreset(rawOption);
  await loadPicture(option);
  if (extension === 'svg') return Buffer.from(renderSvg(option));
  if (option.image?.startsWith('https://')) {
    throw new TypeError('Node.js PNG exports need the logo as a base64 image data URL.');
  }
  if (nodeOption?.fontFile && (option.title?.trim() || option.description?.trim())) {
    return renderWithFontFile(option, nodeOption.fontFile);
  }
  const sharp = await loadSharp();
  return sharp(Buffer.from(renderSvg(option))).png().toBuffer();
}

export function renderPng(option: HuamaQrOption, nodeOption?: NodeRenderOption): Promise<Buffer> {
  return getRawData(option, 'png', nodeOption);
}

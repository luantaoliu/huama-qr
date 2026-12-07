import {
  blobToDataUrl, decodeImage, embedImage, paintCanvas, parseSvg, pngBlob, svgBlob,
} from './browser.js';
import { getDecodedImage, loadImage } from './image-data.js';
import { mergeOption } from './options.js';
import { templateOf } from './presets.js';
import { renderQr } from './svg.js';
import type { DownloadOption, FileExtension, HuamaQrOption, HuamaQrUpdate } from './types.js';

export type * from './types.js';
export type {
  HalftonePresetStyle, QrPreset, QrPresets, SquarePresetStyle, SunflowerPresetStyle,
} from './presets.js';
export type { MailtoPayloadOption, VCardPayloadOption, WifiPayloadOption } from './payloads.js';
export { mailtoPayload, smsPayload, telPayload, vcardPayload, wifiPayload } from './payloads.js';
export { applyPreset, QR_PRESETS } from './presets.js';
export { renderSvg } from './svg.js';

export type SvgExtension = (svg: SVGSVGElement, option: Readonly<HuamaQrOption>) => void;

interface Rendered {
  svg: string;
  /** False while a halftone picture is still decoding. */
  complete: boolean;
}

function pictureOf(option: HuamaQrOption): string | undefined {
  return option.template === 'halftone' ? option.halftoneOption?.image : undefined;
}

function isRemote(source: string | null | undefined): source is string {
  return typeof source === 'string' && source.startsWith('https://');
}

export class HuamaQr {
  private option: HuamaQrOption;
  private svg: string;
  private complete: boolean;
  private element?: SVGSVGElement | HTMLCanvasElement;
  private extension?: SvgExtension;
  /** Bumped on every change so stale async work can bail out. */
  private version = 0;

  constructor(option: HuamaQrOption) {
    this.option = structuredClone(option);
    const { svg, complete } = this.render(this.option);
    this.svg = svg;
    this.complete = complete;
  }

  /** Insert the preview into `container`. Resolves once it shows the finished code. */
  async append(container: Element): Promise<void> {
    await this.ready();
    const version = this.version;
    const element = await this.createPreview(container.ownerDocument);
    container.appendChild(element);
    this.element?.remove();
    this.element = element;
    if (version !== this.version) await this.refreshPreview();
  }

  destroy(): void {
    this.version++;
    this.element?.remove();
    this.element = undefined;
  }

  /**
   * Change part of the option. Nested option objects merge shallowly and `null` resets one.
   * Invalid input throws synchronously and keeps the previous code.
   */
  update(update: HuamaQrUpdate): Promise<void> {
    return this.setOption(mergeOption(this.option, structuredClone(update)));
  }

  /** Replace the whole option, e.g. from a reactive form. */
  setOption(option: HuamaQrOption): Promise<void> {
    const next = structuredClone(option);
    const rendered = this.render(next);
    this.option = next;
    this.commit(rendered);
    return this.refreshPreview();
  }

  /** The current SVG. For halftone codes, await `append()`, `update()` or `setOption()` first. */
  toSvg(): string {
    return this.svg;
  }

  applyExtension(extension: SvgExtension): Promise<void> {
    const rendered = this.render(this.option, extension);
    this.extension = extension;
    this.commit(rendered);
    return this.refreshPreview();
  }

  deleteExtension(): Promise<void> {
    const rendered = this.render(this.option, null);
    this.extension = undefined;
    this.commit(rendered);
    return this.refreshPreview();
  }

  async getRawData(extension: FileExtension = 'svg', scale = 1): Promise<Blob> {
    if (extension === 'svg') {
      const embed = typeof document !== 'undefined' && this.option.logoOption?.saveAsBlob !== false;
      return svgBlob(await this.exportSvg(embed));
    }
    if (extension !== 'png') throw new TypeError('Unsupported file extension; use svg or png.');
    if (typeof document === 'undefined') {
      throw new Error('For PNG export on Node.js, use getRawData() or renderPng() from huama-qr/node.');
    }
    const canvas = document.createElement('canvas');
    await paintCanvas(canvas, await this.exportSvg(true), scale);
    return pngBlob(canvas);
  }

  async toDataUrl(extension: FileExtension = 'svg', scale = 1): Promise<string> {
    if (extension === 'svg') {
      const embed = typeof document !== 'undefined' && this.option.logoOption?.saveAsBlob !== false;
      return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(await this.exportSvg(embed))}`;
    }
    return blobToDataUrl(await this.getRawData(extension, scale));
  }

  async download({ name = 'huama-qr', extension = 'svg', scale = 2 }: DownloadOption = {}): Promise<void> {
    if (typeof document === 'undefined') throw new Error('download requires a browser.');
    const file = await this.getRawData(extension, extension === 'svg' ? 1 : scale);
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    const suffix = `.${extension}`;
    link.download = name.toLowerCase().endsWith(suffix) ? name : `${name}${suffix}`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private commit(rendered: Rendered) {
    this.version++;
    this.svg = rendered.svg;
    this.complete = rendered.complete;
  }

  /** `extension` undefined keeps the current one, null renders without. */
  private render(option: HuamaQrOption, extension: SvgExtension | null | undefined = this.extension): Rendered {
    const picture = pictureOf(option);
    const complete = !picture || Boolean(getDecodedImage(picture));
    const svg = renderQr(option, 'skip');
    if (!extension) return { svg, complete };
    const owner = this.element?.ownerDocument ?? globalThis.document;
    if (!owner) throw new Error('SVG extensions require a browser document.');
    const element = parseSvg(owner, svg);
    extension(element, structuredClone(option));
    return { svg: element.outerHTML, complete };
  }

  /** Wait until the current code includes its halftone picture. */
  private async ready(): Promise<void> {
    while (!this.complete) {
      if (typeof document === 'undefined') {
        throw new Error('Halftone pictures are decoded in the browser; on Node.js use getRawData() from huama-qr/node.');
      }
      const version = this.version;
      await loadImage(pictureOf(this.option)!, decodeImage);
      if (version === this.version) this.commit(this.render(this.option));
    }
  }

  private async exportSvg(embed: boolean): Promise<string> {
    await this.ready();
    const { option, svg } = this;
    if (!embed || !isRemote(option.image)) return svg;
    const image = await embedImage(option.image, option.logoOption?.crossOrigin);
    return this.render({ ...option, image }).svg;
  }

  private async createPreview(document: Document): Promise<SVGSVGElement | HTMLCanvasElement> {
    if (this.option.type !== 'canvas') return parseSvg(document, this.svg);
    const canvas = document.createElement('canvas');
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    await paintCanvas(canvas, await this.exportSvg(true), dpr);
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', `${templateOf(this.option)} QR code`);
    canvas.style.width = `${canvas.width / dpr}px`;
    canvas.style.height = `${canvas.height / dpr}px`;
    return canvas;
  }

  /** Swap the preview for the current code, keeping the old one until the new one is ready. */
  private async refreshPreview(): Promise<void> {
    await this.ready();
    const element = this.element;
    if (!element) return;
    const version = this.version;
    const next = await this.createPreview(element.ownerDocument);
    if (version !== this.version || this.element !== element) return;
    element.replaceWith(next);
    this.element = next;
  }
}

/** @deprecated Use {@link HuamaQr}. */
export const RadialQrCode = HuamaQr;
/** @deprecated Use {@link HuamaQr}. */
export type RadialQrCode = HuamaQr;

export default HuamaQr;

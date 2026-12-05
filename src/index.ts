import { embedLogo, paintCanvas, parseSvg, rasterBlob, svgBlob } from './browser.js';
import { renderSvg } from './svg.js';
import type {
  CommonQrOptions, DownloadOptions, FileExtension, QrTemplate,
  RadialQrOptions, RadialQrUpdate, SunflowerQrOptions,
} from './types.js';

export type * from './types.js';
export { renderSvg } from './svg.js';

export type SvgExtension = (svg: SVGSVGElement, options: Readonly<RadialQrOptions>) => void;

type StoredOptions = CommonQrOptions & { template?: QrTemplate } &
  Pick<SunflowerQrOptions, 'badge' | 'badgeOptions'>;

function withTemplate(options: StoredOptions): RadialQrOptions {
  const { template, badge, badgeOptions, ...common } = options;
  return template === 'square' ? { ...common, template } : { ...common, template, badge, badgeOptions };
}

function mergeOptions(current: StoredOptions, update: RadialQrUpdate): StoredOptions {
  const {
    dotsOptions, cornersSquareOptions, cornersDotOptions, backgroundOptions,
    qrOptions, imageOptions, badgeOptions, textOptions, ...values
  } = update;
  return {
    ...current, ...values,
    dotsOptions: { ...current.dotsOptions, ...dotsOptions },
    cornersSquareOptions: cornersSquareOptions || current.cornersSquareOptions
      ? { ...current.cornersSquareOptions, ...cornersSquareOptions }
      : undefined,
    cornersDotOptions: cornersDotOptions || current.cornersDotOptions
      ? { ...current.cornersDotOptions, ...cornersDotOptions }
      : undefined,
    backgroundOptions: { ...current.backgroundOptions, ...backgroundOptions },
    qrOptions: { ...current.qrOptions, ...qrOptions },
    imageOptions: { ...current.imageOptions, ...imageOptions },
    badgeOptions: { ...current.badgeOptions, ...badgeOptions },
    textOptions: { ...current.textOptions, ...textOptions },
  };
}

export class RadialQrCode {
  private options: StoredOptions;
  private svg: string;
  private element?: SVGSVGElement | HTMLCanvasElement;
  private extension?: SvgExtension;

  constructor(options: RadialQrOptions) {
    this.options = structuredClone(options);
    this.svg = renderSvg(withTemplate(this.options));
  }

  append(container: Element): Promise<void> {
    const { element, ready } = this.createPreview(container.ownerDocument);
    container.appendChild(element);
    this.element?.remove();
    this.element = element;
    return ready;
  }

  update(options: RadialQrUpdate): Promise<void> {
    if ((options.badge !== undefined || options.badgeOptions !== undefined) && options.template !== 'sunflower') {
      throw new TypeError('Set template to sunflower when updating a corner badge.');
    }
    const next = mergeOptions(this.options, structuredClone(options));
    const svg = this.render(next, this.extension);
    this.options = next;
    this.svg = svg;
    return this.refreshPreview();
  }

  toSvg(): string {
    return this.svg;
  }

  applyExtension(extension: SvgExtension): Promise<void> {
    const svg = this.render(this.options, extension);
    this.extension = extension;
    this.svg = svg;
    return this.refreshPreview();
  }

  deleteExtension(): Promise<void> {
    const svg = this.render(this.options);
    this.extension = undefined;
    this.svg = svg;
    return this.refreshPreview();
  }

  async getRawData(extension: FileExtension = 'svg'): Promise<Blob> {
    if (extension === 'svg') {
      const embed = typeof document !== 'undefined' && this.options.imageOptions?.saveAsBlob !== false;
      return svgBlob(await this.exportSvg(embed));
    }
    if (extension !== 'png' && extension !== 'jpeg' && extension !== 'webp') {
      throw new TypeError('Unsupported file extension.');
    }
    if (typeof document === 'undefined') {
      throw new Error('For raster export on Node.js, import getRawData or renderPng from radial-qr-code/node.');
    }

    const canvas = document.createElement('canvas');
    await paintCanvas(canvas, await this.exportSvg(true), extension === 'jpeg');
    return rasterBlob(canvas, extension);
  }

  async download({ name = 'radial-qr', extension = 'svg' }: DownloadOptions = {}): Promise<void> {
    if (typeof document === 'undefined') throw new Error('download requires a browser.');
    const file = await this.getRawData(extension);
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.download = `${name}.${extension}`;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private render(options: StoredOptions, extension?: SvgExtension): string {
    const normalized = withTemplate(options);
    const svg = renderSvg(normalized);
    if (!extension) return svg;
    const owner = this.element?.ownerDocument ?? globalThis.document;
    if (!owner) throw new Error('SVG extensions require a browser document.');
    const element = parseSvg(owner, svg);
    extension(element, structuredClone(normalized));
    return element.outerHTML;
  }

  private async exportSvg(embed: boolean): Promise<string> {
    const { options, extension, svg } = this;
    if (!embed || !options.image?.startsWith('https://')) return svg;
    const image = await embedLogo(options.image, options.imageOptions?.crossOrigin);
    return this.render({ ...options, image }, extension);
  }

  private createPreview(document: Document) {
    if (this.options.type !== 'canvas') {
      return { element: parseSvg(document, this.svg), ready: Promise.resolve() };
    }
    const element = document.createElement('canvas');
    element.setAttribute('role', 'img');
    element.setAttribute('aria-label', this.options.template === 'square' ? 'Square QR code' : 'Radial QR code');
    const ready = this.exportSvg(true).then((svg) => paintCanvas(element, svg));
    return { element, ready };
  }

  private refreshPreview(): Promise<void> {
    if (!this.element) return Promise.resolve();
    const { element, ready } = this.createPreview(this.element.ownerDocument);
    this.element.replaceWith(element);
    this.element = element;
    return ready;
  }
}

export default RadialQrCode;

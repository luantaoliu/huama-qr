import { renderSvg } from './svg.js';
import type { DownloadOptions, FileExtension, RadialQrOptions } from './types.js';

export type * from './types.js';
export { renderSvg } from './svg.js';

export class RadialQrCode {
  private options: RadialQrOptions;
  private svg: string;
  private element?: SVGSVGElement;

  constructor(options: RadialQrOptions) {
    this.options = {
      ...options,
      dotsOptions: { ...options.dotsOptions },
      backgroundOptions: { ...options.backgroundOptions },
      imageOptions: { ...options.imageOptions },
      badgeOptions: { ...options.badgeOptions },
      textOptions: { ...options.textOptions },
    };
    this.svg = renderSvg(this.options);
  }

  append(container: Element): void {
    const element = this.createElement(container.ownerDocument);
    container.appendChild(element);
    this.element?.remove();
    this.element = element;
  }

  update(options: Partial<RadialQrOptions>): void {
    const next = {
      ...this.options,
      ...options,
      dotsOptions: { ...this.options.dotsOptions, ...options.dotsOptions },
      backgroundOptions: { ...this.options.backgroundOptions, ...options.backgroundOptions },
      imageOptions: { ...this.options.imageOptions, ...options.imageOptions },
      badgeOptions: { ...this.options.badgeOptions, ...options.badgeOptions },
      textOptions: { ...this.options.textOptions, ...options.textOptions },
    };
    const svg = renderSvg(next);
    this.options = next;
    this.svg = svg;

    if (this.element) {
      const element = this.createElement(this.element.ownerDocument);
      this.element.replaceWith(element);
      this.element = element;
    }
  }

  toSvg(): string {
    return this.svg;
  }

  async getRawData(extension: FileExtension = 'svg'): Promise<Blob> {
    const svg = new Blob([this.svg], { type: 'image/svg+xml;charset=utf-8' });
    if (extension === 'svg') return svg;
    if (extension !== 'png') throw new TypeError('Unsupported file extension.');
    if (typeof document === 'undefined') {
      throw new Error('For Node.js PNG output, import renderPng from radial-qr-code/node.');
    }

    const url = URL.createObjectURL(svg);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('2D canvas is unavailable.');
      context.drawImage(image, 0, 0);
      return await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Unable to export PNG.'));
        }, 'image/png');
      });
    } finally {
      URL.revokeObjectURL(url);
    }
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

  private createElement(document: Document): SVGSVGElement {
    const template = document.createElement('template');
    template.innerHTML = this.svg;
    return template.content.firstElementChild as SVGSVGElement;
  }
}

export default RadialQrCode;

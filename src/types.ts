export type RadialQrStyle = 'classic' | 'dots' | 'blocks' | 'dashes';
export type FileExtension = 'svg' | 'png';

export interface DotsOptions {
  /** Hex color (#RGB or #RRGGBB). */
  color?: string;
  type?: RadialQrStyle;
}

export interface BackgroundOptions {
  /** Hex color (#RGB or #RRGGBB). */
  color?: string;
}

export interface ImageOptions {
  /** Logo diameter as a fraction of the symbol. Defaults to 0.29, maximum 0.34. */
  size?: number;
}

export interface RadialQrOptions {
  /** HTTPS URL. Text outside the compact URL alphabet uses UTF-8 byte mode. */
  data: string;
  /** Output width and height in pixels. Defaults to 600. */
  size?: number;
  /** Padding in output pixels. Defaults to 0. */
  margin?: number;
  dotsOptions?: DotsOptions;
  backgroundOptions?: BackgroundOptions;
  /** Center logo as a base64 PNG, JPEG or WebP data URL. */
  image?: string | null;
  imageOptions?: ImageOptions;
  /** Optional corner badge as a base64 PNG, JPEG or WebP data URL. */
  badge?: string | null;
}

export interface DownloadOptions {
  /** File name without an extension. */
  name?: string;
  extension?: FileExtension;
}

export type RadialQrStyle =
  | 'classic' | 'dots' | 'blocks' | 'dashes'
  | 'square' | 'rounded' | 'extra-rounded' | 'classy' | 'classy-rounded';
export type QrTemplate = 'sunflower' | 'square';
export type ImageShape = 'circle' | 'square';
export type RasterExtension = 'png' | 'jpeg' | 'webp';
export type FileExtension = 'svg' | RasterExtension;

export interface Gradient {
  type: 'linear' | 'radial';
  /** Linear gradient rotation in radians. */
  rotation?: number;
  colorStops: { offset: number; color: string }[];
}

export interface BackgroundOptions {
  /** A CSS color, including transparent. */
  color?: string;
  gradient?: Gradient | null;
}

export interface DotsOptions extends BackgroundOptions {
  type?: RadialQrStyle;
  /** Use whole-pixel modules for standard QR codes when there is room. */
  roundSize?: boolean;
}

export interface CornerOptions extends BackgroundOptions {
  type?: RadialQrStyle | 'dot';
}

export interface QrOptions {
  /** Standard QR version, from 1 to 40. Zero selects automatically. */
  typeNumber?: number;
  mode?: 'Numeric' | 'Alphanumeric' | 'Byte' | 'Kanji';
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
}

export interface ImageOptions {
  /** Logo diameter or width as a fraction of the code area. Maximum 0.34. */
  size?: number;
  /** Alias for size. */
  imageSize?: number;
  shape?: ImageShape;
  /** Extra standard QR padding around the logo, in output pixels. */
  margin?: number;
  /** Remove standard QR data modules covered by the logo. Defaults to true. */
  hideBackgroundDots?: boolean;
  /** Credentials policy when the browser embeds a remote logo. */
  crossOrigin?: 'anonymous' | 'use-credentials';
  /** Embed a remote logo in browser SVG exports. Defaults to true. */
  saveAsBlob?: boolean;
}

export interface BadgeOptions {
  /** Sunflower badge diameter as a fraction of the code area. Maximum 112/600. */
  size?: number;
}

export interface TextOptions {
  titleSize?: number;
  descriptionSize?: number;
  titleColor?: string;
  descriptionColor?: string;
  /** SVG font family list. PNG export uses the renderer's installed fonts. */
  fontFamily?: string;
}

export interface CommonQrOptions {
  /** An HTTPS URL for sunflower codes, or non-empty text for standard QR codes. */
  data: string;
  /** Default width and height of the code area in pixels. Defaults to 600. */
  size?: number;
  width?: number;
  height?: number;
  /** Browser preview element. Defaults to svg. */
  type?: 'canvas' | 'svg';
  /** Circular decoration around a standard QR code. */
  shape?: 'circle' | 'square';
  margin?: number;
  qrOptions?: QrOptions;
  dotsOptions?: DotsOptions;
  cornersSquareOptions?: CornerOptions;
  cornersDotOptions?: CornerOptions;
  backgroundOptions?: BackgroundOptions;
  /** Center logo as a base64 PNG, JPEG or WebP data URL, or an HTTPS URL. */
  image?: string | null;
  imageOptions?: ImageOptions;
  /** Optional text centered below the code. */
  title?: string | null;
  description?: string | null;
  textOptions?: TextOptions;
}

export interface SunflowerQrOptions extends CommonQrOptions {
  /** Sunflower codes are the default. */
  template?: 'sunflower';
  /** Use true for the built-in icon, a base64 image URL for a custom one, or false to hide it. */
  badge?: boolean | string | null;
  badgeOptions?: BadgeOptions;
}

export interface SquareQrOptions extends CommonQrOptions {
  template: 'square';
  badge?: never;
  badgeOptions?: never;
}

export type RadialQrOptions = SunflowerQrOptions | SquareQrOptions;

export type RadialQrUpdate = Partial<CommonQrOptions> & (
  | ({ template: 'sunflower' } & Pick<SunflowerQrOptions, 'badge' | 'badgeOptions'>)
  | { template?: QrTemplate; badge?: never; badgeOptions?: never }
);

export interface DownloadOptions {
  name?: string;
  extension?: FileExtension;
}

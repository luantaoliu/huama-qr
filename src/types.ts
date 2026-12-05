export type RadialQrStyle = 'classic' | 'dots' | 'blocks' | 'dashes';
export type QrTemplate = 'sunflower' | 'square';
export type ImageShape = 'circle' | 'square';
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
  /** Logo diameter or width as a fraction of the code area. Maximum 0.34. */
  size?: number;
  shape?: ImageShape;
}

export interface BadgeOptions {
  /** Badge diameter as a fraction of the code area. Maximum 112/600. */
  size?: number;
}

export interface TextOptions {
  /** Title font size in output pixels. */
  titleSize?: number;
  /** Description font size in output pixels. */
  descriptionSize?: number;
  titleColor?: string;
  descriptionColor?: string;
  /** SVG font family list. PNG export uses the renderer's installed fonts. */
  fontFamily?: string;
}

export interface RadialQrOptions {
  /** An HTTPS URL for sunflower codes, or non-empty text for square QR codes. */
  data: string;
  /** Sunflower codes by default. Use 'square' for a standard QR code. */
  template?: QrTemplate;
  /** Width of the image and height of the code area in pixels. Defaults to 600. */
  size?: number;
  /** Padding in output pixels. Defaults to 0. */
  margin?: number;
  dotsOptions?: DotsOptions;
  backgroundOptions?: BackgroundOptions;
  /** Center logo as a base64 PNG, JPEG or WebP data URL. */
  image?: string | null;
  imageOptions?: ImageOptions;
  /** Use true for the built-in link icon, a base64 image URL for a custom one, or false to hide it. */
  badge?: boolean | string | null;
  badgeOptions?: BadgeOptions;
  /** Optional text centered below the code. */
  title?: string | null;
  description?: string | null;
  textOptions?: TextOptions;
}

export interface DownloadOptions {
  /** File name without an extension. */
  name?: string;
  extension?: FileExtension;
}

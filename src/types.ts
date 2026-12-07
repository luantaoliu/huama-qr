/**
 * Every code is one of three templates. Each template is its own member of the
 * {@link HuamaQrOption} union, so options that only make sense for one template
 * (badge, halftone picture, dot styles…) are rejected by TypeScript elsewhere.
 *
 * - `square`    — standard QR code.
 * - `sunflower` — radial "sunflower" link code (HTTPS URLs only). The default.
 * - `halftone`  — standard QR code drawn as halftone dots over a picture.
 */
export type QrTemplate = 'square' | 'sunflower' | 'halftone';

/** Module styles of standard square codes. */
export type SquareDotStyle =
  | 'square' | 'rounded' | 'extra-rounded' | 'classy' | 'classy-rounded'
  | 'dots' | 'dashes' | 'drawing';

/** Mark styles of radial sunflower codes. */
export type SunflowerDotStyle =
  | 'classic' | 'dots' | 'blocks' | 'dashes' | 'classy' | 'classy-rounded' | 'drawing';

/** Finder (position marker) outline styles, shared by every template. */
export type FinderStyle = 'square' | 'rounded' | 'extra-rounded' | 'classy' | 'classy-rounded' | 'dot';

/** Shape of the halftone screen dots. */
export type HalftoneDotShape = 'square' | 'circle';

export type ImageShape = 'circle' | 'square' | 'rounded';

/** Export formats. PNG keeps a transparent background when `backgroundOption.color` is `transparent`. */
export type FileExtension = 'svg' | 'png';

export type SquarePresetName = 'classic' | 'coffee' | 'matcha' | 'ocean' | 'drawing';
export type SunflowerPresetName = 'classic' | 'gold' | 'matcha';
export type HalftonePresetName = 'classic' | 'ocean';

export interface Gradient {
  type: 'linear' | 'radial';
  /** Linear gradient rotation in radians. */
  rotation?: number;
  colorStops: { offset: number; color: string }[];
}

export interface PaintOption {
  /** A CSS color, including transparent. */
  color?: string;
  gradient?: Gradient | null;
}

export interface BackgroundOption extends PaintOption {
  /** Corner roundness of the background, from 0 (square) to 1 (circle/pill). */
  round?: number;
}

export interface FinderOption extends PaintOption {
  type?: FinderStyle;
}

export interface SquareDotOption extends PaintOption {
  /** Defaults to `square`. */
  type?: SquareDotStyle;
  /** Snap modules to whole output pixels when there is room. */
  snapPixels?: boolean;
}

export interface SunflowerDotOption extends PaintOption {
  /** Defaults to `classic`. */
  type?: SunflowerDotStyle;
}

export interface HalftoneOption {
  /**
   * The picture behind the code: a base64 PNG, JPEG or WebP data URL, or (in the browser)
   * a CORS-enabled HTTPS URL. It is dithered into dots on a grid three times finer than
   * the QR modules, so every module keeps its data dot in the center.
   */
  image: string;
  /** Dot shape for both picture and data dots. Defaults to `square`. */
  shape?: HalftoneDotShape;
  /** Opacity of the picture dots, from 0 to 1. Data dots stay opaque. Defaults to 1. */
  opacity?: number;
  /** Brightness multiplier applied before dithering, from 0.2 to 3. Defaults to 1.25. */
  brightness?: number;
  /** Contrast multiplier applied before dithering, from 0.2 to 3. Defaults to 1.15. */
  contrast?: number;
}

/** Standard QR encoding (square and halftone templates). */
export interface QrEncodingOption {
  /** QR version from 1 to 40. Zero or undefined selects the smallest that fits. */
  version?: number;
  mode?: 'Numeric' | 'Alphanumeric' | 'Byte' | 'Kanji';
  /** Error correction level. Defaults to H for halftone codes and codes with a logo, otherwise M. */
  errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
}

export interface LogoOption {
  /** Logo diameter or width as a fraction of the code area, at most 0.34. */
  size?: number;
  shape?: ImageShape;
  /** Extra clear space around the logo, in output pixels. */
  margin?: number;
  /** Ring/frame width around the logo in output pixels. Defaults to ~1.2% of the code side; 0 disables it. */
  borderWidth?: number;
  /** Ring/frame color around the logo. Defaults to #ffffff. */
  borderColor?: string;
  /** Square and halftone codes: remove data modules covered by the logo. Defaults to true. */
  hideBackgroundDots?: boolean;
  /** Credentials policy when the browser embeds a remote logo. */
  crossOrigin?: 'anonymous' | 'use-credentials';
  /** Embed a remote logo in browser SVG exports. Defaults to true. */
  embed?: boolean;
}

export interface BadgeOption {
  /** Badge diameter as a fraction of the code area, at most 112/600. */
  size?: number;
}

export interface TextOption {
  titleSize?: number;
  descriptionSize?: number;
  titleColor?: string;
  descriptionColor?: string;
  /** Space between the code and the caption block in pixels; may be negative. Defaults to 8. */
  marginTop?: number;
  /** Space between title and description in pixels. Defaults to 4. */
  gap?: number;
  /** SVG font family list. PNG export uses the renderer's installed fonts. */
  fontFamily?: string;
}

/** Options every template accepts. */
export interface BaseQrOption {
  /** HTTPS URL (sunflower) or any non-empty text (square, halftone). */
  data: string;
  /** Default width and height in pixels. Defaults to 600. */
  size?: number;
  width?: number;
  height?: number;
  /** Space around the code inside the background, in pixels. */
  margin?: number;
  /** Browser preview element. Defaults to svg. */
  type?: 'svg' | 'canvas';
  /** Defaults to transparent. Pass a color (e.g. `#ffffff`) for a solid or rounded card background. */
  backgroundOption?: BackgroundOption;
  /** Colour (or gradient) of the data dots. Each template adds its own dot settings. */
  dotOption?: PaintOption;
  /** Outer finder frame. */
  cornerFrameOption?: FinderOption;
  /** Inner finder dot. */
  cornerCenterOption?: FinderOption;
  /** Center logo: a base64 PNG, JPEG or WebP data URL, or an HTTPS URL. */
  image?: string | null;
  logoOption?: LogoOption;
  /** Optional caption centered below the code. */
  title?: string | null;
  description?: string | null;
  textOption?: TextOption;
}

export interface SquareQrOption extends BaseQrOption {
  template: 'square';
  preset?: SquarePresetName;
  qrOption?: QrEncodingOption;
  dotOption?: SquareDotOption;
  badge?: never;
  badgeOption?: never;
  halftoneOption?: never;
}

export interface SunflowerQrOption extends BaseQrOption {
  /** Sunflower is the default template. */
  template?: 'sunflower';
  preset?: SunflowerPresetName;
  dotOption?: SunflowerDotOption;
  /** `true` for the built-in link icon, an image data URL for a custom one, false to hide it. */
  badge?: boolean | string | null;
  badgeOption?: BadgeOption;
  qrOption?: never;
  halftoneOption?: never;
}

export interface HalftoneQrOption extends BaseQrOption {
  template: 'halftone';
  preset?: HalftonePresetName;
  qrOption?: QrEncodingOption;
  /** Colour (or gradient) of every halftone dot. */
  dotOption?: PaintOption;
  /** The picture and its halftone screen. Only halftone codes accept a picture. */
  halftoneOption: HalftoneOption;
  badge?: never;
  badgeOption?: never;
}

export type HuamaQrOption = SquareQrOption | SunflowerQrOption | HalftoneQrOption;

type NestedOptionKey =
  | 'dotOption' | 'cornerFrameOption' | 'cornerCenterOption' | 'backgroundOption'
  | 'logoOption' | 'textOption' | 'qrOption' | 'badgeOption' | 'halftoneOption';

/** Nested option objects merge shallowly; `null` resets one to its defaults. */
type Patch<T> = {
  [K in keyof T]?: K extends NestedOptionKey ? Partial<NonNullable<T[K]>> | null : T[K];
};

/**
 * A partial change for {@link HuamaQr.update}. Name the template to change
 * template-only options or to switch templates; options the new template does
 * not support are dropped.
 */
export type HuamaQrUpdate =
  | (Patch<BaseQrOption> & {
    template?: undefined;
    preset?: never;
    qrOption?: never;
    badge?: never;
    badgeOption?: never;
    halftoneOption?: never;
  })
  | ({ template: 'square' } & Patch<Omit<SquareQrOption, 'template'>>)
  | ({ template: 'sunflower' } & Patch<Omit<SunflowerQrOption, 'template'>>)
  | ({ template: 'halftone' } & Patch<Omit<HalftoneQrOption, 'template'>>);

export interface DownloadOption {
  name?: string;
  extension?: FileExtension;
  /** Pixel density for PNG downloads, from 1 to 4. Defaults to 2. */
  scale?: number;
}

/** @deprecated Use {@link HuamaQrOption}. */
export type RadialQrOption = HuamaQrOption;
/** @deprecated Use {@link HuamaQrUpdate}. */
export type RadialQrUpdate = HuamaQrUpdate;

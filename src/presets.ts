import type {
  BackgroundOption, FinderOption, HalftoneOption, HalftonePresetName, HuamaQrOption, LogoOption, PaintOption,
  QrTemplate, SquareDotOption, SquarePresetName, SunflowerDotOption, SunflowerPresetName, TextOption,
} from './types.js';

interface StyleFields<Dot> {
  margin?: number;
  dotOption?: Dot;
  cornerFrameOption?: FinderOption;
  cornerCenterOption?: FinderOption;
  backgroundOption?: BackgroundOption;
  logoOption?: LogoOption;
  textOption?: TextOption;
}

export type SquarePresetStyle = StyleFields<SquareDotOption>;
export type SunflowerPresetStyle = StyleFields<SunflowerDotOption> & { badge?: boolean };
export type HalftonePresetStyle = StyleFields<PaintOption> & {
  halftoneOption?: Omit<HalftoneOption, 'image'>;
};

export interface QrPreset<Style> {
  label: string;
  style: Style;
}

/** Style presets per template. They never set a background, so every preset is transparent by default. */
export interface QrPresets {
  square: Record<SquarePresetName, QrPreset<SquarePresetStyle>>;
  sunflower: Record<SunflowerPresetName, QrPreset<SunflowerPresetStyle>>;
  halftone: Record<HalftonePresetName, QrPreset<HalftonePresetStyle>>;
}

const linear = (rotation: number, from: string, to: string) => ({
  type: 'linear' as const,
  rotation,
  colorStops: [{ offset: 0, color: from }, { offset: 1, color: to }],
});

export const QR_PRESETS: Readonly<QrPresets> = {
  square: {
    classic: {
      label: '经典黑白',
      style: {
        margin: 20,
        dotOption: { type: 'square', color: '#171717', snapPixels: true },
        backgroundOption: { round: 0.06 },
        textOption: { titleColor: '#171717', descriptionColor: '#525252' },
      },
    },
    coffee: {
      label: '棕咖',
      style: {
        margin: 24,
        dotOption: { type: 'rounded', snapPixels: true, gradient: linear(Math.PI / 4, '#3b2417', '#7c4a2d') },
        cornerFrameOption: { type: 'extra-rounded', color: '#3b2417' },
        cornerCenterOption: { type: 'dot', color: '#9a5b32' },
        backgroundOption: { round: 0.1 },
        logoOption: { shape: 'circle' },
        textOption: { titleColor: '#2d1c12', descriptionColor: '#735846' },
      },
    },
    matcha: {
      label: '抹茶绿',
      style: {
        margin: 24,
        dotOption: { type: 'classy-rounded', snapPixels: true, gradient: linear(Math.PI / 3, '#153e32', '#2b6149') },
        cornerFrameOption: { type: 'rounded', color: '#163c34' },
        cornerCenterOption: { type: 'rounded', color: '#426b48' },
        backgroundOption: { round: 0.1 },
        logoOption: { shape: 'rounded' },
        textOption: { titleColor: '#153e32', descriptionColor: '#566b5c' },
      },
    },
    ocean: {
      label: '海蓝',
      style: {
        margin: 24,
        dotOption: { type: 'rounded', snapPixels: true, gradient: linear(Math.PI / 4, '#0f2f54', '#1d6fa5') },
        cornerFrameOption: { type: 'extra-rounded', color: '#0f2f54' },
        cornerCenterOption: { type: 'dot', color: '#0284c7' },
        backgroundOption: { round: 0.12 },
        logoOption: { shape: 'circle' },
        textOption: { titleColor: '#0f2f54', descriptionColor: '#486581' },
      },
    },
    drawing: {
      label: '手绘',
      style: {
        margin: 20,
        dotOption: { type: 'drawing', color: '#1c1917' },
        backgroundOption: { round: 0.08 },
        logoOption: { shape: 'circle' },
        textOption: { titleColor: '#1c1917', descriptionColor: '#57534e' },
      },
    },
  },
  sunflower: {
    classic: {
      label: '经典黑',
      style: {
        margin: 20,
        dotOption: { type: 'classic', color: '#171717' },
        backgroundOption: { round: 0.12 },
        textOption: { titleColor: '#171717', descriptionColor: '#525252' },
      },
    },
    gold: {
      label: '葵花棕',
      style: {
        margin: 20,
        badge: true,
        dotOption: { type: 'classic', gradient: linear(Math.PI / 4, '#2e1d14', '#8a5228') },
        cornerFrameOption: { type: 'dot', color: '#3b2417' },
        cornerCenterOption: { type: 'dot', color: '#a1622a' },
        backgroundOption: { round: 0.12 },
        logoOption: { shape: 'circle' },
        textOption: { titleColor: '#2e1d14', descriptionColor: '#785a46' },
      },
    },
    matcha: {
      label: '抹茶绿',
      style: {
        margin: 20,
        dotOption: { type: 'classy-rounded', gradient: linear(Math.PI / 3, '#153e32', '#2b6149') },
        cornerFrameOption: { type: 'dot', color: '#163c34' },
        cornerCenterOption: { type: 'dot', color: '#426b48' },
        backgroundOption: { round: 0.12 },
        logoOption: { shape: 'circle' },
        textOption: { titleColor: '#153e32', descriptionColor: '#566b5c' },
      },
    },
  },
  halftone: {
    classic: {
      label: '黑白网点',
      style: {
        margin: 20,
        dotOption: { color: '#111111' },
        cornerFrameOption: { type: 'square', color: '#111111' },
        cornerCenterOption: { type: 'square', color: '#111111' },
        backgroundOption: { round: 0.06 },
        halftoneOption: { shape: 'square' },
        textOption: { titleColor: '#111111', descriptionColor: '#525252' },
      },
    },
    ocean: {
      label: '蓝调圆点',
      style: {
        margin: 20,
        dotOption: { color: '#1e293b' },
        cornerFrameOption: { type: 'extra-rounded', color: '#0f172a' },
        cornerCenterOption: { type: 'dot', color: '#2563eb' },
        backgroundOption: { round: 0.1 },
        logoOption: { shape: 'circle' },
        halftoneOption: { shape: 'circle' },
        textOption: { titleColor: '#0f172a', descriptionColor: '#475569' },
      },
    },
  },
};

const MERGED_KEYS = [
  'dotOption', 'cornerFrameOption', 'cornerCenterOption', 'backgroundOption', 'logoOption', 'textOption',
  'halftoneOption',
] as const;

export function templateOf(option: { template?: QrTemplate }): QrTemplate {
  return option.template ?? 'sunflower';
}

/**
 * Resolve `option.preset`: the preset style goes underneath, and every field the option
 * sets itself wins. The result no longer has a `preset`.
 */
export function applyPreset<T extends HuamaQrOption>(option: T): T {
  const { preset: name, ...rest } = option;
  if (name === undefined) return option;
  const presets: Record<string, QrPreset<object>> = QR_PRESETS[templateOf(option)];
  const preset = Object.hasOwn(presets, name) ? presets[name] : undefined;
  if (!preset) throw new TypeError(`Unknown ${templateOf(option)} preset: ${name}.`);

  const merged: Record<string, unknown> = { ...preset.style };
  for (const [key, value] of Object.entries(rest)) {
    if (value !== undefined) merged[key] = value;
  }
  const style = preset.style as Record<string, object | undefined>;
  const own = rest as Record<string, object | undefined>;
  for (const key of MERGED_KEYS) {
    if (style[key] && own[key]) merged[key] = { ...style[key], ...own[key] };
  }
  return merged as T;
}

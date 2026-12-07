import { templateOf } from './presets.js';
import { DOT_STYLES } from './svg.js';
import type { HuamaQrOption, HuamaQrUpdate, QrTemplate } from './types.js';

const NESTED = new Set([
  'dotOption', 'cornerFrameOption', 'cornerCenterOption', 'backgroundOption',
  'logoOption', 'textOption', 'qrOption', 'badgeOption', 'halftoneOption',
]);

/** Options that only some templates accept. */
const TEMPLATE_ONLY: Record<string, readonly QrTemplate[]> = {
  qrOption: ['square', 'halftone'],
  badge: ['sunflower'],
  badgeOption: ['sunflower'],
  halftoneOption: ['halftone'],
};

type Fields = Record<string, unknown>;

/** Move an option to another template, dropping what the new template does not accept. */
function retarget(option: Fields, from: QrTemplate, to: QrTemplate): Fields {
  if (from === to) return { ...option };
  const next: Fields = { ...option, template: to };
  delete next.preset;
  for (const [key, templates] of Object.entries(TEMPLATE_ONLY)) {
    if (!templates.includes(to)) delete next[key];
  }
  if (option.dotOption) {
    const { type, snapPixels, ...paint } = option.dotOption as Fields;
    next.dotOption = {
      ...paint,
      ...(typeof type === 'string' && DOT_STYLES[to].includes(type) ? { type } : {}),
      ...(to === 'square' && snapPixels !== undefined ? { snapPixels } : {}),
    };
  }
  return next;
}

/**
 * Apply an update: top-level values replace, nested option objects merge shallowly,
 * `null` resets a nested option and `undefined` leaves a value alone.
 */
export function mergeOption(current: HuamaQrOption, update: HuamaQrUpdate): HuamaQrOption {
  const next = retarget(current as unknown as Fields, templateOf(current), update.template ?? templateOf(current));
  for (const [key, value] of Object.entries(update)) {
    if (value === undefined || key === 'template') continue;
    if (!NESTED.has(key)) next[key] = value;
    else if (value === null) delete next[key];
    else next[key] = { ...(next[key] as Fields | undefined), ...(value as Fields) };
  }
  return next as unknown as HuamaQrOption;
}

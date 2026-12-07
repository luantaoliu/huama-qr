import HuamaQr, {
  QR_PRESETS,
  type FileExtension,
  type FinderOption,
  type FinderStyle,
  type HalftoneDotShape,
  type HalftonePresetStyle,
  type HuamaQrOption,
  type ImageShape,
  type PaintOption,
  type QrEncodingOption,
  type QrTemplate,
  type SquareDotStyle,
  type SquarePresetStyle,
  type SunflowerDotStyle,
  type SunflowerPresetStyle,
} from '../src/index.js';

// ---------------------------------------------------------------------------
// State: everything the form edits. `buildOption()` turns it into a typed option.
// ---------------------------------------------------------------------------

type Level = '' | NonNullable<QrEncodingOption['errorCorrectionLevel']>;

interface StyleState {
  margin: number;
  background: { transparent: boolean; color: string; round: number };
  dots: { mode: 'solid' | 'gradient'; color: string; from: string; to: string; gradient: 'linear' | 'radial'; angle: number };
  finder: {
    frame: '' | FinderStyle; frameColor: string; frameFollow: boolean;
    center: '' | FinderStyle; centerColor: string; centerFollow: boolean;
  };
  text: { marginTop: number; gap: number; titleColor: string; descriptionColor: string };
}

interface State extends StyleState {
  template: QrTemplate;
  preset: string | null;
  data: string;
  title: string;
  description: string;
  size: number;
  level: Level;
  logo: { image: string | null; shape: ImageShape; size: number; borderWidth: number; borderColor: string };
  square: { style: SquareDotStyle };
  sunflower: { style: SunflowerDotStyle; badge: 'none' | 'builtin' | 'custom'; badgeImage: string | null };
  halftone: { image: string; shape: HalftoneDotShape; opacity: number; brightness: number; contrast: number; version: number };
}

const defaultStyle = (): StyleState => ({
  margin: 20,
  background: { transparent: true, color: '#ffffff', round: 0 },
  dots: { mode: 'solid', color: '#171717', from: '#171717', to: '#525252', gradient: 'linear', angle: 45 },
  finder: {
    frame: '', frameColor: '#171717', frameFollow: true,
    center: '', centerColor: '#171717', centerFollow: true,
  },
  text: { marginTop: 8, gap: 4, titleColor: '#171717', descriptionColor: '#454545' },
});

const state: State = {
  ...defaultStyle(),
  template: 'square',
  preset: null,
  data: 'https://example.com/coffee',
  title: '山岚咖啡',
  description: '扫码查看今日菜单',
  size: 360,
  level: '',
  logo: { image: null, shape: 'circle', size: 0.24, borderWidth: 6, borderColor: '#ffffff' },
  square: { style: 'square' },
  sunflower: { style: 'classic', badge: 'builtin', badgeImage: null },
  halftone: { image: '', shape: 'square', opacity: 1, brightness: 1.25, contrast: 1.15, version: 0 },
};

/** Fields that are content rather than style: editing them keeps the active preset. */
const CONTENT_FIELDS = new Set(['data', 'title', 'description', 'size', 'level']);

/** Values the form can show but that are derived from other state. */
const DERIVED: Record<string, () => unknown> = {
  'logo.enabled': () => Boolean(state.logo.image),
};

function getPath(path: string): unknown {
  if (DERIVED[path]) return DERIVED[path]();
  return path.split('.').reduce<unknown>((value, key) => (value as Record<string, unknown>)?.[key], state);
}

function setPath(path: string, value: unknown) {
  const keys = path.split('.');
  const last = keys.pop()!;
  const target = keys.reduce<Record<string, unknown>>((object, key) => object[key] as Record<string, unknown>, state as never);
  target[last] = value;
  if (!CONTENT_FIELDS.has(path)) state.preset = null;
}

// ---------------------------------------------------------------------------
// Static data
// ---------------------------------------------------------------------------

interface StyleItem<T> {
  value: T;
  label: string;
  icon: string;
}

const SQUARE_STYLES: StyleItem<SquareDotStyle>[] = [
  { value: 'square', label: '方块', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="6" height="6"/><rect x="9" y="2" width="6" height="6"/><rect x="16" y="9" width="6" height="6"/><rect x="2" y="9" width="6" height="6"/><rect x="9" y="16" width="6" height="6"/><rect x="16" y="16" width="6" height="6"/></svg>' },
  { value: 'rounded', label: '圆角', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="13" height="6" rx="2"/><rect x="2" y="9" width="6" height="6" rx="2"/><rect x="16" y="9" width="6" height="13" rx="2"/><rect x="9" y="16" width="6" height="6" rx="2"/></svg>' },
  { value: 'extra-rounded', label: '大圆角', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="2" width="13" height="6" rx="3"/><rect x="2" y="9" width="6" height="6" rx="3"/><rect x="16" y="9" width="6" height="13" rx="3"/><rect x="9" y="16" width="6" height="6" rx="3"/></svg>' },
  { value: 'classy', label: '斜角', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 2h10v6H2V5a3 3 0 0 1 3-3zm11 7h6v10a3 3 0 0 1-3 3h-3V9zM5 9h3v6H2v-3a3 3 0 0 1 3-3zm4 7h6v3a3 3 0 0 1-3 3H9v-6z"/></svg>' },
  { value: 'classy-rounded', label: '圆润斜角', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h9v6H2V6a4 4 0 0 1 4-4zm10 7h6v9a4 4 0 0 1-4 4h-2V9zM6 9h2v6H2v-2a4 4 0 0 1 4-4zm3 7h6v2a4 4 0 0 1-4 4H9v-6z"/></svg>' },
  { value: 'dots', label: '圆点', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="5" r="2.8"/><circle cx="12" cy="5" r="2.8"/><circle cx="5" cy="12" r="2.8"/><circle cx="19" cy="12" r="2.8"/><circle cx="12" cy="19" r="2.8"/><circle cx="19" cy="19" r="2.8"/></svg>' },
  { value: 'dashes', label: '短划', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="2" y="3" width="6" height="4" rx="2"/><rect x="9" y="3" width="6" height="4" rx="2"/><rect x="2" y="10" width="6" height="4" rx="2"/><rect x="16" y="10" width="6" height="4" rx="2"/><rect x="9" y="17" width="6" height="4" rx="2"/><rect x="16" y="17" width="6" height="4" rx="2"/></svg>' },
  { value: 'drawing', label: '手绘', icon: '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="0.8"><path d="M2.5 2.8 L8 2.2 L7.6 8.1 L2.1 7.7 Z M9.6 2.1 L15.2 2.9 L14.7 7.8 L9.1 8.2 Z M2.4 9.5 L7.8 9.2 L8.2 15 L2.1 14.6 Z M16.2 9.4 L21.8 9.8 L21.3 15.1 L15.8 14.7 Z M9.4 16.3 L15 15.9 L14.6 21.8 L9.2 21.2 Z"/></svg>' },
];

const SUNFLOWER_STYLES: StyleItem<SunflowerDotStyle>[] = [
  { value: 'classic', label: '放射线', icon: '<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="12" y1="2.5" x2="12" y2="7.5"/><line x1="12" y1="16.5" x2="12" y2="21.5"/><line x1="2.5" y1="12" x2="7.5" y2="12"/><line x1="16.5" y1="12" x2="21.5" y2="12"/><line x1="5.3" y1="5.3" x2="8.8" y2="8.8"/><line x1="15.2" y1="15.2" x2="18.7" y2="18.7"/></svg>' },
  { value: 'dots', label: '圆点', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="4" r="2"/><circle cx="19" cy="8" r="2"/><circle cx="19" cy="16" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="5" cy="16" r="2"/><circle cx="5" cy="8" r="2"/></svg>' },
  { value: 'blocks', label: '方格', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="10" y="2" width="4" height="4"/><rect x="17" y="6" width="4" height="4" transform="rotate(30 19 8)"/><rect x="17" y="14" width="4" height="4" transform="rotate(-30 19 16)"/><rect x="10" y="18" width="4" height="4"/><rect x="3" y="14" width="4" height="4" transform="rotate(30 5 16)"/><rect x="3" y="6" width="4" height="4" transform="rotate(-30 5 8)"/></svg>' },
  { value: 'dashes', label: '短划', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="10.5" y="2" width="3" height="5" rx="1.5"/><rect x="10.5" y="17" width="3" height="5" rx="1.5"/><rect x="2" y="10.5" width="5" height="3" rx="1.5"/><rect x="17" y="10.5" width="5" height="3" rx="1.5"/></svg>' },
  { value: 'classy', label: '微圆角', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="10" y="2" width="4" height="5" rx="1"/><rect x="10" y="17" width="4" height="5" rx="1"/><rect x="2" y="10" width="5" height="4" rx="1"/><rect x="17" y="10" width="5" height="4" rx="1"/></svg>' },
  { value: 'classy-rounded', label: '胶囊', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="10" y="2" width="4" height="5" rx="2"/><rect x="10" y="17" width="4" height="5" rx="2"/><rect x="2" y="10" width="5" height="4" rx="2"/><rect x="17" y="10" width="5" height="4" rx="2"/></svg>' },
  { value: 'drawing', label: '手绘', icon: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12.4" cy="4.2" r="2.2"/><circle cx="18.6" cy="8.5" r="1.8"/><circle cx="19.2" cy="15.7" r="2.3"/><circle cx="11.6" cy="19.8" r="1.9"/><circle cx="5.4" cy="16.2" r="2.2"/><circle cx="4.8" cy="8.1" r="2"/></svg>' },
];

const FINDER_STYLES: [('' | FinderStyle), string][] = [
  ['', '默认'], ['square', '方形'], ['rounded', '圆角'], ['extra-rounded', '大圆角'],
  ['classy', '斜角'], ['classy-rounded', '圆润斜角'], ['dot', '圆形'],
];

const SAMPLE_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 120 120">
  <rect width="120" height="120" fill="#153e34"/>
  <circle cx="60" cy="60" r="52" fill="none" stroke="#97a680" stroke-width="1.5" opacity=".55"/>
  <path d="M27 77 48 46l12 17 11-13 22 27" fill="none" stroke="#fff2d6" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="76" cy="37" r="5.5" fill="#dfac68"/>
</svg>`;

const SAMPLE_PICTURE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <rect width="240" height="240" fill="#f3f4f6"/>
  <path d="M52 108 L44 46 L94 78 Q120 68 146 78 L196 46 L188 108 Q206 142 192 184 Q170 218 120 218 Q70 218 48 184 Q34 142 52 108 Z" fill="#374151"/>
  <path d="M62 96 L57 62 L88 82 Z M178 96 L183 62 L152 82 Z" fill="#9ca3af"/>
  <ellipse cx="120" cy="162" rx="46" ry="38" fill="#d1d5db"/>
  <ellipse cx="88" cy="134" rx="18" ry="13" fill="#ffffff"/>
  <ellipse cx="152" cy="134" rx="18" ry="13" fill="#ffffff"/>
  <circle cx="88" cy="134" r="8" fill="#111827"/>
  <circle cx="152" cy="134" r="8" fill="#111827"/>
  <path d="M111 154 L129 154 L120 165 Z" fill="#111827"/>
</svg>`;

let sampleLogo = '';
let samplePicture = '';

// ---------------------------------------------------------------------------
// State → option
// ---------------------------------------------------------------------------

function dotPaint(): PaintOption {
  const { mode, color, from, to, gradient, angle } = state.dots;
  if (mode === 'solid') return { color };
  return {
    gradient: {
      type: gradient,
      rotation: gradient === 'linear' ? Number(((angle * Math.PI) / 180).toFixed(3)) : 0,
      colorStops: [{ offset: 0, color: from }, { offset: 1, color: to }],
    },
  };
}

function finderOption(type: '' | FinderStyle, color: string, follow: boolean): FinderOption | undefined {
  if (!type && follow) return undefined;
  return { ...(type ? { type } : {}), ...(follow ? {} : { color }) };
}

function buildOption(): HuamaQrOption {
  const side = state.size - state.margin * 2;
  const { logo, finder, text, background } = state;
  const common = {
    data: state.data,
    size: state.size,
    margin: state.margin,
    title: state.title.trim() || null,
    description: state.description.trim() || null,
    backgroundOption: { color: background.transparent ? 'transparent' : background.color, round: background.round },
    cornerFrameOption: finderOption(finder.frame, finder.frameColor, finder.frameFollow),
    cornerCenterOption: finderOption(finder.center, finder.centerColor, finder.centerFollow),
    image: logo.image,
    logoOption: logo.image
      ? {
        shape: logo.shape,
        size: logo.size,
        borderWidth: Math.min(logo.borderWidth, Math.floor(side * 0.08)),
        borderColor: logo.borderColor,
      }
      : undefined,
    textOption: { ...text },
  };
  const level = state.level || undefined;

  switch (state.template) {
    case 'square':
      return {
        template: 'square',
        ...common,
        dotOption: { ...dotPaint(), type: state.square.style, roundSize: true },
        qrOption: level ? { errorCorrectionLevel: level } : undefined,
      };
    case 'sunflower': {
      const { badge, badgeImage, style } = state.sunflower;
      return {
        template: 'sunflower',
        ...common,
        dotOption: { ...dotPaint(), type: style },
        badge: badge === 'none' ? false : badge === 'custom' && badgeImage ? badgeImage : true,
      };
    }
    case 'halftone': {
      const { image, shape, opacity, brightness, contrast, version } = state.halftone;
      return {
        template: 'halftone',
        ...common,
        dotOption: dotPaint(),
        qrOption: level || version ? { errorCorrectionLevel: level, typeNumber: version || undefined } : undefined,
        halftoneOption: { image, shape, opacity, brightness, contrast },
      };
    }
  }
}

function applyPresetToState(template: QrTemplate, name: string) {
  const presets = QR_PRESETS[template] as Record<string, { style: SquarePresetStyle & SunflowerPresetStyle & HalftonePresetStyle }>;
  const { style } = presets[name];
  Object.assign(state, defaultStyle());
  state.margin = style.margin ?? 20;

  const dot = style.dotOption ?? {};
  const stops = dot.gradient?.colorStops ?? [];
  state.dots.mode = dot.gradient ? 'gradient' : 'solid';
  state.dots.color = dot.color ?? stops[0]?.color ?? '#000000';
  if (dot.gradient) {
    state.dots.from = stops[0]?.color ?? state.dots.from;
    state.dots.to = stops.at(-1)?.color ?? state.dots.to;
    state.dots.gradient = dot.gradient.type;
    state.dots.angle = Math.round(((dot.gradient.rotation ?? 0) * 180) / Math.PI);
  }
  if (template === 'square' && dot.type) state.square.style = dot.type as SquareDotStyle;
  if (template === 'sunflower' && dot.type) state.sunflower.style = dot.type as SunflowerDotStyle;

  const { cornerFrameOption: frame, cornerCenterOption: center } = style;
  Object.assign(state.finder, {
    frame: frame?.type ?? '', frameColor: frame?.color ?? state.dots.color, frameFollow: !frame?.color,
    center: center?.type ?? '', centerColor: center?.color ?? state.dots.color, centerFollow: !center?.color,
  });
  state.background.round = style.backgroundOption?.round ?? 0;
  state.logo.shape = style.logoOption?.shape ?? 'circle';
  state.logo.borderColor = style.logoOption?.borderColor ?? '#ffffff';
  Object.assign(state.text, {
    titleColor: style.textOption?.titleColor ?? state.text.titleColor,
    descriptionColor: style.textOption?.descriptionColor ?? state.text.descriptionColor,
  });
  if (template === 'sunflower') state.sunflower.badge = style.badge ? 'builtin' : 'none';
  if (template === 'halftone') state.halftone.shape = style.halftoneOption?.shape ?? 'square';
  state.preset = name;
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

let qr: HuamaQr | null = null;
let renderTicket = 0;
let renderQueued = false;
let lastCode = '';

function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => {
    renderQueued = false;
    void render();
  });
}

function formatCode(option: HuamaQrOption): string {
  const placeholders: Record<string, string> = {
    image: '<Logo 的 base64 Data URL>',
    badge: '<角标的 base64 Data URL>',
  };
  const json = JSON.stringify(option, (key, value) => {
    if (typeof value !== 'string' || !value.startsWith('data:')) return value;
    return placeholders[key] ?? '<图片的 base64 Data URL>';
  }, 2);
  return `const qr = new HuamaQr(${json});`;
}

async function render() {
  const ticket = ++renderTicket;
  syncForm();
  const banner = $('errorBanner');
  const preview = $('preview');
  try {
    const option = buildOption();
    lastCode = formatCode(option);
    $('codeOutput').textContent = lastCode;
    if (!qr) qr = new HuamaQr(option);
    else await qr.setOption(option);
    if (!preview.firstElementChild) await qr.append(preview);
    if (ticket === renderTicket) banner.hidden = true;
  } catch (error) {
    if (ticket !== renderTicket) return;
    banner.textContent = `无法生成：${error instanceof Error ? error.message : String(error)}`;
    banner.hidden = false;
  }
}

// ---------------------------------------------------------------------------
// State → form
// ---------------------------------------------------------------------------

const FORMATS: Record<string, (value: number) => string> = {
  px: (value) => `${value}px`,
  deg: (value) => `${value}°`,
  percent: (value) => `${Math.round(value * 100)}%`,
  fixed2: (value) => value.toFixed(2),
  version: (value) => (value ? `版本 ${value}` : '自动'),
};

let renderedTemplate: QrTemplate | null = null;

function buildTemplateParts() {
  const template = state.template;
  renderedTemplate = template;

  const list = $('presetList');
  list.replaceChildren(...Object.entries(QR_PRESETS[template]).map(([name, preset]) => {
    const style = preset.style as { dotOption?: PaintOption };
    const swatch = style.dotOption?.gradient?.colorStops[0]?.color ?? style.dotOption?.color ?? '#171717';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'preset-chip';
    button.dataset.preset = name;
    button.innerHTML = `<span class="preset-swatch" style="background:${swatch}"></span>${preset.label}`;
    return button;
  }));

  const grid = $('dotStyleGrid');
  const items: StyleItem<string>[] = template === 'square' ? SQUARE_STYLES : template === 'sunflower' ? SUNFLOWER_STYLES : [];
  grid.replaceChildren(...items.map((item) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'style-card';
    button.dataset.style = item.value;
    button.setAttribute('role', 'radio');
    button.innerHTML = `${item.icon}<span>${item.label}</span>`;
    return button;
  }));
}

function syncForm() {
  const template = state.template;
  if (renderedTemplate !== template) buildTemplateParts();

  document.querySelectorAll<HTMLElement>('.template-card').forEach((card) => {
    const active = card.dataset.template === template;
    card.classList.toggle('active', active);
    card.setAttribute('aria-checked', String(active));
  });
  document.querySelectorAll<HTMLElement>('[data-templates]').forEach((element) => {
    element.hidden = !element.dataset.templates!.split(' ').includes(template);
  });
  document.querySelectorAll<HTMLElement>('.preset-chip').forEach((chip) => {
    chip.classList.toggle('active', chip.dataset.preset === state.preset);
  });
  const dotStyle = template === 'square' ? state.square.style : state.sunflower.style;
  document.querySelectorAll<HTMLElement>('.style-card').forEach((card) => {
    const active = card.dataset.style === dotStyle;
    card.classList.toggle('active', active);
    card.setAttribute('aria-checked', String(active));
  });

  document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-bind]').forEach((input) => {
    const value = getPath(input.dataset.bind!);
    if (input instanceof HTMLInputElement && input.type === 'checkbox') input.checked = Boolean(value);
    else if (input.value !== String(value)) input.value = String(value);
  });
  document.querySelectorAll<HTMLOutputElement>('[data-show]').forEach((output) => {
    output.textContent = FORMATS[output.dataset.format ?? 'fixed2'](Number(getPath(output.dataset.show!)));
  });
  document.querySelectorAll<HTMLElement>('[data-segmented]').forEach((group) => {
    const value = String(getPath(group.dataset.segmented!));
    group.querySelectorAll<HTMLButtonElement>('button').forEach((button) => {
      button.classList.toggle('active', button.dataset.value === value);
    });
  });
  document.querySelectorAll<HTMLElement>('[data-when]').forEach((element) => {
    const [path, expected] = element.dataset.when!.split('=');
    element.hidden = String(getPath(path)) !== expected;
  });

  const thumb = $<HTMLImageElement>('pictureThumb');
  if (thumb.getAttribute('src') !== state.halftone.image) thumb.src = state.halftone.image;
  $('badgeHint').textContent = state.sunflower.badgeImage ? '已上传自定义角标' : '未上传时显示链接图标';
  $('preview').classList.toggle('transparent', state.background.transparent);
}

// ---------------------------------------------------------------------------
// Form → state
// ---------------------------------------------------------------------------

function showToast(message: string) {
  const toast = $('toast');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(Number(toast.dataset.timer));
  toast.dataset.timer = String(window.setTimeout(() => { toast.hidden = true; }, 2200));
}

/** Read an uploaded image, scaled down so the option (and its SVG) stays small. */
async function readImageFile(file: File, maxSide: number): Promise<string> {
  if (!/^image\/(?:png|jpeg|webp)$/.test(file.type)) throw new Error('请选择 PNG、JPEG 或 WebP 图片');
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.9);
}

function svgToPng(svg: string, size: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      canvas.getContext('2d')!.drawImage(image, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };
    image.onerror = (error) => {
      URL.revokeObjectURL(url);
      reject(error);
    };
    image.src = url;
  });
}

function onFile(inputId: string, maxSide: number, apply: (dataUrl: string) => void) {
  const input = $<HTMLInputElement>(inputId);
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    try {
      apply(await readImageFile(file, maxSide));
      scheduleRender();
    } catch (error) {
      showToast(error instanceof Error ? error.message : String(error));
    }
  });
}

function bindEvents() {
  const controls = document.querySelector('.sidebar')!;

  const onInput = (event: Event) => {
    const input = event.target as HTMLInputElement | HTMLSelectElement;
    const path = input.dataset.bind;
    if (!path) return;
    const value = input instanceof HTMLInputElement && input.type === 'checkbox'
      ? input.checked
      : input instanceof HTMLInputElement && input.type === 'range'
        ? Number(input.value)
        : input.value;
    setPath(path, value);
    scheduleRender();
  };
  controls.addEventListener('input', onInput);
  controls.addEventListener('change', onInput);

  controls.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button');
    if (!button) return;
    if (button.dataset.template) {
      state.template = button.dataset.template as QrTemplate;
      state.preset = null;
    } else if (button.dataset.preset) {
      applyPresetToState(state.template, button.dataset.preset);
    } else if (button.dataset.style) {
      if (state.template === 'square') state.square.style = button.dataset.style as SquareDotStyle;
      else state.sunflower.style = button.dataset.style as SunflowerDotStyle;
      state.preset = null;
    } else if (button.dataset.value !== undefined && button.parentElement?.dataset.segmented) {
      const path = button.parentElement.dataset.segmented;
      const current = getPath(path);
      setPath(path, typeof current === 'boolean' ? button.dataset.value === 'true' : button.dataset.value);
    } else {
      return;
    }
    scheduleRender();
  });

  document.querySelectorAll<HTMLSelectElement>('[data-finder-select]').forEach((select) => {
    select.replaceChildren(...FINDER_STYLES.map(([value, label]) => new Option(label, value)));
  });

  onFile('logoFile', 320, (image) => { state.logo.image = image; });
  onFile('badgeFile', 160, (image) => {
    state.sunflower.badgeImage = image;
    state.sunflower.badge = 'custom';
  });
  onFile('pictureFile', 640, (image) => { state.halftone.image = image; });
  $('sampleLogoBtn').addEventListener('click', () => {
    state.logo.image = sampleLogo;
    scheduleRender();
  });
  $('clearLogoBtn').addEventListener('click', () => {
    state.logo.image = null;
    scheduleRender();
  });
  $('samplePictureBtn').addEventListener('click', () => {
    state.halftone.image = samplePicture;
    scheduleRender();
  });

  const drop = $('pictureDrop');
  drop.addEventListener('dragover', (event) => {
    event.preventDefault();
    drop.classList.add('dragging');
  });
  drop.addEventListener('dragleave', () => drop.classList.remove('dragging'));
  drop.addEventListener('drop', async (event) => {
    event.preventDefault();
    drop.classList.remove('dragging');
    const file = event.dataTransfer?.files[0];
    if (!file) return;
    try {
      state.halftone.image = await readImageFile(file, 640);
      scheduleRender();
    } catch (error) {
      showToast(error instanceof Error ? error.message : String(error));
    }
  });

  document.querySelectorAll<HTMLButtonElement>('[data-download]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!qr) return;
      const extension = button.dataset.download as FileExtension;
      try {
        await qr.download({
          name: `huama-qr-${state.template}`,
          extension,
          scale: Number($<HTMLSelectElement>('pngScale').value),
        });
        showToast(`已导出 ${extension.toUpperCase()}${state.background.transparent ? '（透明背景）' : ''}`);
      } catch (error) {
        showToast(error instanceof Error ? error.message : '导出失败');
      }
    });
  });

  $('copyCodeBtn').addEventListener('click', async (event) => {
    event.preventDefault();
    await navigator.clipboard.writeText(lastCode);
    showToast('配置代码已复制');
  });
}

async function main() {
  bindEvents();
  [sampleLogo, samplePicture] = await Promise.all([svgToPng(SAMPLE_LOGO_SVG, 200), svgToPng(SAMPLE_PICTURE_SVG, 240)]);
  state.logo.image = sampleLogo;
  state.halftone.image = samplePicture;
  applyPresetToState('square', 'matcha');
  await render();
}

void main();

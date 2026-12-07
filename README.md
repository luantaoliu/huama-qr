# Huama QR · 花码

[![npm version](https://img.shields.io/npm/v/huama-qr?color=276749&style=flat-square)](https://www.npmjs.com/package/huama-qr)
[![license](https://img.shields.io/github/license/luantaoliu/huama-qr?color=2c4338&style=flat-square)](./LICENSE)
[![live playground](https://img.shields.io/badge/playground-online-348660?style=flat-square)](https://huama-qr.vercel.app)

English | [简体中文](./README.zh-CN.md)

A TypeScript QR code generator for both **browser** and **Node.js**. Share one strongly typed option object across frontend preview/download and backend file/API generation. Supports **standard square**, **radial sunflower**, and **halftone picture** QR codes with **SVG** and **PNG** export.

**[Try the Live Playground →](https://huama-qr.vercel.app)**

```sh
npm i huama-qr
```

<p align="center">
  <img src="./examples/social-preview.png" alt="Huama QR: sunflower, rounded gradient, halftone photo, and hand-drawn sketch QR codes" width="800" />
</p>

## Three QR Templates

Options are modeled as a discriminated union by `template`. Each template only accepts its own fields — invalid combinations are caught by TypeScript at compile time:

| `template` | Payload | Template-specific options |
| --- | --- | --- |
| `'sunflower'` *(default)* | HTTPS URL (up to 60 chars) | `dotOption.type` (radial styles), `badge`, `badgeOption` |
| `'square'` | Any non-empty text | `dotOption.type` (square styles), `dotOption.snapPixels`, `qrOption` |
| `'halftone'` | Any non-empty text | `halftoneOption` *(required, includes picture)*, `qrOption` |

All templates support `backgroundOption`, `cornerFrameOption` / `cornerCenterOption` (finder eyes), center logos (`image`, `logoOption`), and captions (`title`, `description`, `textOption`).

## Browser Preview & Download

```html
<div id="qr"></div>
<button id="download" type="button">Download PNG</button>
```

```ts
import HuamaQr from 'huama-qr';

const qr = new HuamaQr({
  template: 'sunflower',
  data: 'https://example.com/coffee',
  size: 360,
  title: 'Shanlan Coffee',
  badge: true,
});

await qr.append(document.querySelector('#qr')!);

document.querySelector('#download')!.addEventListener('click', async () => {
  await qr.download({ name: 'coffee', extension: 'png' });
});
```

| Method | Description |
| --- | --- |
| `update(patch)` | Partially update options. Nested objects are shallow-merged; pass `null` to reset a group (e.g. `cornerFrameOption: null`). Specify `template` when switching templates or updating template-only fields. |
| `setOption(option)` | Replace the entire option object (ideal for reactive forms). |
| `getRawData(ext)` / `toDataUrl(ext)` | Return a `Blob` or Data URL (`'svg'` or `'png'`). |
| `download({ name, extension, scale })` | Trigger a browser download. PNG defaults to `2x` pixel density. |
| `toSvg()` / `destroy()` | Return the SVG markup / unmount the preview element. |
| `applyExtension(fn)` / `deleteExtension()` | Post-process the generated SVG element. |

Renders SVG by default; set `type: 'canvas'` for HiDPI Canvas preview. Invalid options throw synchronously while preserving the last valid output.

## Halftone Picture QR Codes

Use `template: 'halftone'` to blend a photograph or illustration into a scannable QR code. The image is center-cropped and Floyd–Steinberg dithered onto a 3× finer dot grid: the center sub-dot of each module carries QR data, the surrounding 8 sub-dots render the picture, and finder/alignment patterns stay intact.

```ts
const qr = new HuamaQr({
  template: 'halftone',
  data: 'https://example.com/coffee',
  halftoneOption: {
    image: 'data:image/jpeg;base64,...', // Required: PNG / JPEG / WebP
    shape: 'circle',   // 'square' (default) or 'circle'
    opacity: 0.8,      // Picture dot opacity (data dots stay opaque)
    brightness: 1.25,  // Pre-dither brightness (default 1.25)
    contrast: 1.15,    // Pre-dither contrast (default 1.15)
  },
  dotOption: { color: '#1e293b' },
  qrOption: { version: 8 }, // Higher version = finer halftone screen
});

await qr.append(document.querySelector('#qr')!);
```

<p align="center">
  <img src="./examples/halftone.png" alt="Square-dot, circle-dot, and transparent halftone QR codes" width="750" />
</p>

> Pictures decode asynchronously: await `append()`, `update()`, or `setOption()` before calling `toSvg()` (export methods wait automatically). Halftone codes default to `errorCorrectionLevel: 'H'`. Lighter pictures scan more easily — try lowering `opacity` or raising `brightness`.

## Node.js Backend Generation

Import from `huama-qr/node`. SVG works with zero native dependencies; install `sharp` (`npm i sharp`) when you need PNG export or halftone picture decoding.

```ts
import { writeFile } from 'node:fs/promises';
import { renderPng, renderSvg } from 'huama-qr/node';

const option = {
  template: 'square' as const,
  data: 'https://example.com/coffee',
  size: 720,
  margin: 24,
  title: 'Shanlan Coffee',
  description: 'Scan for today’s menu',
  textOption: { titleSize: 52, descriptionSize: 32 },
  dotOption: { type: 'rounded' as const, color: '#17382a', snapPixels: true },
  cornerFrameOption: { type: 'rounded' as const, color: '#203967' },
  cornerCenterOption: { type: 'dot' as const, color: '#a0354c' },
  backgroundOption: { color: '#ffffff', round: 0.08 },
};

await writeFile('coffee.svg', renderSvg(option));
await writeFile('coffee.png', await renderPng(option));
```

- `renderSvg()` returns an SVG string synchronously; `getRawData(option, 'svg' | 'png')` and `renderPng()` return a `Buffer`.
- For halftone codes in Node.js, use `await getRawData(option, 'svg')` or call `await loadPicture(option)` before `renderSvg()`. Pass logos and halftone pictures as base64 Data URLs.
- Captions prioritize `textOption.fontFamily` with cross-platform system font fallbacks (macOS / Windows / Linux). In minimal Linux/Docker containers without CJK fonts, pass a local font file: `renderPng(option, { fontFile: './NotoSansSC-Regular.ttf' })`.

## Background & Transparency

Backgrounds are **transparent by default** (`backgroundOption.color: 'transparent'`), and PNG exports preserve full alpha transparency without adding a white backdrop. Set `backgroundOption: { color: '#ffffff', round: 0.1 }` for a solid or rounded card background.

## Styling Reference

<p align="center">
  <img src="./examples/styling.png" alt="Classic square and rounded gradient QR codes" width="532" />
</p>

| Category | Options |
| --- | --- |
| Presets | Per-template presets: square (`classic`, `coffee`, `matcha`, `ocean`, `drawing`), sunflower (`classic`, `gold`, `matcha`), halftone (`classic`, `ocean`). Use `{ template: 'square', preset: 'matcha', ... }` and override any field. Also exports `QR_PRESETS` and `applyPreset()`. |
| Size & Margin | `size`, `width`, `height`, `margin` (set `margin: 0` for edge-to-edge full bleed). |
| Square Dots | `dotOption.type`: `square`, `rounded`, `extra-rounded`, `classy`, `classy-rounded`, `dots`, `dashes`, `drawing`. `snapPixels: true` aligns modules to whole pixels. |
| Sunflower Marks | `dotOption.type`: `classic`, `dots`, `blocks`, `dashes`, `classy`, `classy-rounded`, `drawing`. |
| Finder Eyes | `cornerFrameOption` (outer frame) and `cornerCenterOption` (inner dot): `square`, `rounded`, `extra-rounded`, `classy`, `classy-rounded`, `dot`. |
| Paint | `dotOption`, finder options, and `backgroundOption` all support solid `color` or `gradient` (`linear` / `radial` with `colorStops` and `rotation` in radians). |
| Center Logo | `image` accepts base64 PNG/JPEG/WebP Data URLs or CORS-enabled HTTPS URLs. `logoOption` configures `size`, `shape` (`circle` / `square` / `rounded`), `borderWidth` / `borderColor` (default white ring; `0` disables), `margin`, `hideBackgroundDots`, and `embed`. |
| Captions | `title` and `description` below the code, styled via `textOption` (`titleSize`, `descriptionSize`, `titleColor`, `descriptionColor`, `marginTop`, `gap`, `fontFamily`). |
| Encoding & Payloads | `qrOption` sets `version` (`1`–`40`, `0` = auto), `mode`, and `errorCorrectionLevel` (`'L' \| 'M' \| 'Q' \| 'H'`). Built-in payload helpers: `wifiPayload()`, `vcardPayload()`, `telPayload()`, `smsPayload()`, `mailtoPayload()`. |

<p align="center">
  <img src="./examples/styles.png" alt="Radial sunflower styles: classic, dots, blocks, dashes" width="988" />
</p>

### Sunflower Corner Badge

`badge: false` hides the corner icon and fills the sector seamlessly with radial marks. Set `badge: true` for the built-in link icon, or pass a custom image Data URL. Resize with `badgeOption.size`:

```ts
await qr.update({ template: 'sunflower', badge: true });
```

<p align="center">
  <img src="./examples/badges.png" alt="Sunflower QR without badge, built-in badge, and custom badge" width="750" />
</p>

## Local Development

```sh
npm ci
npm run dev    # Playground at http://localhost:4173
npm run check  # Typecheck + build + tests + playground bundle
```

## License

MIT

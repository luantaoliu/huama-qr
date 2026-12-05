# Radial QR Code

Generate sunflower and standard QR codes in the browser and Node.js. Choose module and finder styles, add gradients, logos and captions, and export SVG, PNG, JPEG or WebP.

葵花码与标准二维码共用一套 TypeScript API，支持独立配置点阵、定位角、渐变、中心 Logo 和文字大小。右下角图标为葵花码专属。

![Sunflower and square QR cards with a logo and captions](https://raw.githubusercontent.com/luantaoliu/radial-qr-code/main/examples/templates.png)

## Install

```sh
npm install radial-qr-code
```

## Browser

```ts
import RadialQrCode from 'radial-qr-code';

const qr = new RadialQrCode({
  template: 'square',
  data: 'https://example.com/coffee',
  width: 420,
  height: 360,
  margin: 12,
  title: '山岚咖啡',
  description: '扫码查看菜单',
  textOptions: { titleSize: 28, descriptionSize: 17 },
  dotsOptions: { type: 'rounded', color: '#17382a' },
  cornersSquareOptions: { type: 'rounded' },
  cornersDotOptions: { type: 'dot' },
});

await qr.append(document.querySelector('#preview')!);
await qr.download({ name: 'coffee', extension: 'png' });
```

`append(container)` mounts the preview. Use `type: 'canvas'` for Canvas. `update(options)` merges partial options, `toSvg()` returns the SVG string, and `getRawData(extension)` returns a Blob. SVG is the default preview and export format.

## Sunflower corner icon / 葵花码右下角图标

```ts
await qr.update({ template: 'sunflower', badge: false }); // 关闭，默认
await qr.update({ template: 'sunflower', badge: true });  // 内置链接图标
await qr.update({
  template: 'sunflower',
  badge: customBadgeDataUrl, // PNG、JPEG 或 WebP 的 base64 Data URL
  badgeOptions: { size: 0.14 },
});
```

![Sunflower codes without an icon, with the built-in link icon, and with a custom icon](https://raw.githubusercontent.com/luantaoliu/radial-qr-code/main/examples/badges.png)

传 `template: 'square'` 时，TypeScript 会禁止 `badge` 和 `badgeOptions`。更新图标时，显式传 `template: 'sunflower'`。中心 Logo 在两种模板中都可用。

## Styles and gradients

![Rounded QR with a gradient, circular decoration, and an example with independently styled finders](https://raw.githubusercontent.com/luantaoliu/radial-qr-code/main/examples/styling.png)

To use a gradient on the modules, background or either finder part, pass a `gradient` with a list of color stops. Use radians for a linear gradient's rotation.

```ts
await qr.update({
  template: 'square',
  shape: 'circle',
  dotsOptions: {
    type: 'classy-rounded',
    gradient: {
      type: 'linear',
      rotation: Math.PI / 4,
      colorStops: [
        { offset: 0, color: '#163c2d' },
        { offset: 1, color: '#263b73' },
      ],
    },
  },
});
```

| Option | Supported values |
| --- | --- |
| `template` | `sunflower` (default) or `square` (standard QR) |
| `data` | HTTPS URL for sunflower. Non-empty text for standard QR. |
| `size`, `width`, `height`, `margin` | Output dimensions and padding in pixels. The QR stays centered. Caption text adds height. |
| `shape` | `square` (default) or `circle` (decoration around a standard QR) |
| `dotsOptions.type` | `classic`, `dots`, `blocks`, `dashes`, `square`, `rounded`, `extra-rounded`, `classy`, `classy-rounded` |
| `dotsOptions.roundSize` | Round standard QR modules to whole pixels when there is space |
| `cornersSquareOptions`, `cornersDotOptions` | Independent `type`, `color`, and `gradient`. Use the module styles or `dot`. |
| `dotsOptions`, `backgroundOptions` | CSS `color` or `gradient`. The background can be transparent. |
| `qrOptions` | Standard QR only. Set `typeNumber` (0–40), `mode` (Numeric, Alphanumeric, Byte, Kanji), and `errorCorrectionLevel` (L, M, Q, H). |
| `image`, `imageOptions` | Center Logo. Set `size` (or `imageSize`) up to 0.34 and `shape` to `circle` or `square`. For standard QR, set `margin` in pixels and `hideBackgroundDots`. |
| `badge`, `badgeOptions.size` | Sunflower only. Use `true`, `false`, or a custom data URL. Maximum icon diameter is 112/600 of the code area. |
| `title`, `description`, `textOptions` | Wrapped captions. Set `titleSize`, `descriptionSize`, `titleColor`, `descriptionColor`, and `fontFamily`. |

![Original sunflower module styles: classic, dots, blocks and dashes](https://raw.githubusercontent.com/luantaoliu/radial-qr-code/main/examples/styles.png)

Center logos accept PNG, JPEG or WebP data URLs and HTTPS image URLs. For the browser to embed an HTTPS logo in a download, its host must allow cross-origin requests. Use `imageOptions.crossOrigin` to control credentials and `imageOptions.saveAsBlob: false` to keep the original URL in SVG exports. Raster exports always embed the image first.

For browser extensions, pass a function to `applyExtension((svg, options) => { ... })` to edit the generated SVG. The extension also applies to raster exports. Call `deleteExtension()` to remove it.

## Node.js

```ts
import { writeFile } from 'node:fs/promises';
import { getRawData, renderSvg } from 'radial-qr-code/node';

const options = { template: 'square', data: 'https://example.com/coffee' } as const;
await writeFile('coffee.svg', renderSvg(options));
await writeFile('coffee.webp', await getRawData(options, 'webp'));
```

Install `sharp` for Node raster exports (`npm install sharp`, Node.js 20.9+). `getRawData(options, extension)` returns a Buffer and `renderPng(options)` is a PNG shortcut. For raster exports, pass the logo as a data URL. For Chinese captions, the renderer needs a CJK font such as Noto Sans CJK SC.

## Scanning

标准码可用常见二维码扫描器。葵花链接码需要支持该格式的扫码器，微信官方小程序码由微信接口签发。上线前请用目标扫码器试扫实际尺寸和配色。

Sunflower byte mode accepts up to 43 UTF-8 bytes. Longer URLs can use compact encoding when they fit the URL alphabet and available capacity. Oversized URLs throw `RangeError`.

## Development

```sh
npm ci
npm run typecheck
npm test
```

The API takes inspiration from the public [qr-code-styling documentation](https://github.com/kozakdenys/qr-code-styling). Standard QR encoding uses [node-qrcode](https://github.com/soldair/node-qrcode). The sunflower encoder comes from the Jiawei store-code renderer, with format references to [kuima-generator](https://github.com/AnglerS888/kuima-generator) and [Tencent's design notes](https://developer.cloud.tencent.com/article/1005027).

MIT

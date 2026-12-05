# Radial QR Code

Generate sunflower and standard square QR codes in browsers and Node.js, with TypeScript types, embedded logos and captions.

支持放射状葵花链接码和标准方形二维码。可调二维码、中心 Logo、标题和说明的大小，导出 SVG 或 PNG。

![Sunflower and square templates with logos and captions](https://raw.githubusercontent.com/luantaoliu/radial-qr-code/main/examples/templates.png)

![Four radial QR styles, from left to right: Classic, Dots, Blocks, Dashes](https://raw.githubusercontent.com/luantaoliu/radial-qr-code/main/examples/styles.png)

## Install

```sh
npm install radial-qr-code
```

## Browser

```ts
import RadialQrCode from 'radial-qr-code';

const qr = new RadialQrCode({
  template: 'square', // Use 'sunflower' for a radial URL code.
  data: 'https://example.com/coffee',
  size: 360,
  title: '山岚咖啡',
  description: '扫码查看菜单',
  textOptions: { titleSize: 28, descriptionSize: 17 },
  // image: logoDataUrl, // A base64 PNG, JPEG or WebP data URL.
  // imageOptions: { size: 0.24, shape: 'circle' },
  margin: 12,
  dotsOptions: { type: 'classic', color: '#172b25' },
});

qr.append(document.querySelector('#preview')!);
qr.update({ template: 'sunflower', dotsOptions: { type: 'dots' } });
await qr.download({ name: 'coffee', extension: 'png' });
```

- `append(container)` displays the code. Calling it again moves the preview to the new container.
- `update(options)` merges partial options and refreshes the preview. Set `image`, `badge`, `title` or `description` to `null` to remove it.
- `toSvg()` returns an SVG string.
- `getRawData(extension?)` returns a `Promise<Blob>` for SVG or PNG. It defaults to SVG.
- `download(options?)` downloads the export in the browser. It defaults to `radial-qr.svg`.

## Corner icon / 右下角图标

```ts
qr.update({ badge: false });               // 关闭，默认
qr.update({ badge: true });                // 使用内置链接图标
qr.update({ badge: customBadgeDataUrl });  // 自定义 PNG、JPEG 或 WebP 图标
qr.update({ badgeOptions: { size: 0.14 } }); // 徽标直径占码区宽度的 14%
```

![Sunflower and square templates with no badge, a built-in link icon, and a custom icon](https://raw.githubusercontent.com/luantaoliu/radial-qr-code/main/examples/badges.png)

两种模板都可设置徽标。方形码会为徽标预留空间，保留二维码四周的扫码留白。

## Node.js

```ts
import { writeFile } from 'node:fs/promises';
import { renderSvg } from 'radial-qr-code/node';

const options = { data: 'https://example.com/coffee' };
await writeFile('coffee.svg', renderSvg(options));
```

For PNG, install `sharp` separately with `npm install sharp`, then import `renderPng` from `radial-qr-code/node`. It accepts the same options and returns a `Promise<Buffer>`. Node PNG output with `sharp` requires Node.js 20.9 or later. The browser entry also exports the pure `renderSvg` function.

## Options

| Option | Values | Default |
| --- | --- | --- |
| `template` | `sunflower` or `square` | `sunflower` |
| `data` | HTTPS URL for sunflower, any non-empty text for square | Required |
| `size` | Width and height of the code area in pixels, from 1 to 4096 | `600` |
| `margin` | Padding in pixels, less than half of `size` | `0` |
| `dotsOptions.type` | `classic`, `dots`, `blocks`, `dashes` | `classic` |
| `dotsOptions.color` | Hex foreground color | `#000000` |
| `backgroundOptions.color` | Hex background color | `#ffffff` |
| `image` | Center logo as a base64 PNG, JPEG or WebP data URL | — |
| `imageOptions.size` | Logo diameter or width as a fraction of the code area, up to 0.34 | `0.29` for sunflower, `0.23` for square |
| `imageOptions.shape` | `circle` or `square` | `circle` |
| `badge` | `true` for the built-in link icon, `false` to hide, or a base64 PNG, JPEG or WebP data URL | `false` |
| `badgeOptions.size` | Badge diameter as a fraction of the code area, up to 112/600 | 112/600 |
| `title`, `description` | Optional captions that wrap below the symbol | — |
| `textOptions.titleSize`, `textOptions.descriptionSize` | Font sizes in pixels, up to 40% of `size` | 6.5% and 5% of `size` |
| `textOptions.titleColor`, `textOptions.descriptionColor` | Hex caption colors | `#171717` and `#454545` |
| `textOptions.fontFamily` | Font family list | Arial, Noto Sans CJK SC, Noto Sans SC, PingFang SC, sans-serif |

Captions increase only the output height. The QR code area stays square. When exporting Chinese captions on a Linux server, install a CJK font such as Noto Sans CJK SC for the PNG renderer.

TypeScript exports include `RadialQrOptions`, `QrTemplate`, `RadialQrStyle`, `TextOptions`, `ImageOptions`, `BadgeOptions` and `DownloadOptions`.

## Scanning and capacity

放射状码使用葵花链接码格式，需要支持该格式的扫码器。微信官方小程序码需由微信接口签发。建议使用高对比度的深色前景和浅色背景，并用目标扫码器试扫实际尺寸和配色。

Square templates use the standard QR format via [node-qrcode](https://github.com/soldair/node-qrcode) and have a four-module quiet zone. With a logo, they use high error correction.

Sunflower UTF-8 byte mode accepts up to 43 bytes. Longer HTTPS URLs can use compact encoding when their characters fit the URL alphabet and the encoded data fits. Oversized URLs throw `RangeError`. For best results, use a short URL and export at the default size or larger.

## Development

```sh
npm ci
npm run typecheck
npm test
```

The API is inspired by [qr-code-styling](https://github.com/kozakdenys/qr-code-styling). The radial encoder comes from the Jiawei store-code renderer, with protocol references to [kuima-generator](https://github.com/AnglerS888/kuima-generator) and [Tencent's design notes](https://developer.cloud.tencent.com/article/1005027).

MIT

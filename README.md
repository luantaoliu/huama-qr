# Radial QR Code

Generate sunflower-style radial URL codes in browsers and Node.js. Written in TypeScript, with four styles and optional embedded logos.

生成放射状葵花链接码，支持经典放射线、圆点、方块和短划。可自定义颜色、中心 Logo 和右下角徽标，导出 SVG 或 PNG。

![Four radial QR styles, from left to right: Classic, Dots, Blocks, Dashes](https://raw.githubusercontent.com/luantaoliu/radial-qr-code/main/examples/styles.png)

## Install

```sh
npm install radial-qr-code
```

## Browser

```ts
import RadialQrCode from 'radial-qr-code';

const qr = new RadialQrCode({
  data: 'https://example.com/coffee',
  size: 360,
  margin: 12,
  dotsOptions: { type: 'classic', color: '#172b25' },
});

qr.append(document.querySelector('#preview')!);
qr.update({ dotsOptions: { type: 'dots' } });
await qr.download({ name: 'coffee', extension: 'png' });
```

- `append(container)` displays the code. Calling it again moves the preview to the new container.
- `update(options)` merges partial options and refreshes the preview. Use `image: null` or `badge: null` to remove artwork.
- `toSvg()` returns an SVG string.
- `getRawData(extension?)` returns a `Promise<Blob>` for SVG or PNG. It defaults to SVG.
- `download(options?)` downloads the export in the browser. It defaults to `radial-qr.svg`.

## Node.js

```ts
import { writeFile } from 'node:fs/promises';
import { renderSvg } from 'radial-qr-code/node';

const options = { data: 'https://example.com/coffee' };
await writeFile('coffee.svg', renderSvg(options));
```

For PNG, install `sharp` separately with `npm install sharp`, then import `renderPng` from `radial-qr-code/node`. It accepts the same options and returns a `Promise<Buffer>`. SVG generation has no runtime dependencies. The browser entry also exports the pure `renderSvg` function.

## Options

| Option | Values | Default |
| --- | --- | --- |
| `data` | HTTPS URL | Required |
| `size` | Integer from 1 to 4096, in pixels | `600` |
| `margin` | Padding in pixels, less than half of `size` | `0` |
| `dotsOptions.type` | `classic`, `dots`, `blocks`, `dashes` | `classic` |
| `dotsOptions.color` | Hex foreground color | `#000000` |
| `backgroundOptions.color` | Hex background color | `#ffffff` |
| `image` | Center logo as a base64 PNG, JPEG or WebP data URL | — |
| `imageOptions.size` | Logo diameter as a fraction of the symbol, up to 0.34 | `0.29` |
| `badge` | Corner badge as a base64 PNG, JPEG or WebP data URL | — |

TypeScript exports `RadialQrOptions`, `RadialQrStyle`, `DotsOptions`, `BackgroundOptions`, `ImageOptions`, `DownloadOptions` and `FileExtension`.

## Scanning and capacity

放射状码使用葵花链接码格式，需要支持该格式的扫码器。微信官方小程序码需由微信接口签发。建议使用高对比度的深色前景和浅色背景，并用目标扫码器试扫实际尺寸和配色。

UTF-8 byte mode accepts up to 43 bytes. Longer HTTPS URLs can use compact encoding when their characters fit the URL alphabet and the encoded data fits. Oversized URLs throw `RangeError`. For best results, use a short URL and export at the default size or larger.

## Development

```sh
npm ci
npm run typecheck
npm test
```

The API is inspired by [qr-code-styling](https://github.com/kozakdenys/qr-code-styling). The radial encoder comes from the Jiawei store-code renderer, with protocol references to [kuima-generator](https://github.com/AnglerS888/kuima-generator) and [Tencent's design notes](https://developer.cloud.tencent.com/article/1005027).

MIT

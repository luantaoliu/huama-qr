# Huama QR · 花码

[![npm version](https://img.shields.io/npm/v/huama-qr?color=276749&style=flat-square)](https://www.npmjs.com/package/huama-qr)
[![license](https://img.shields.io/github/license/luantaoliu/huama-qr?color=2c4338&style=flat-square)](./LICENSE)
[![live playground](https://img.shields.io/badge/playground-online-348660?style=flat-square)](https://huama-qr.vercel.app)

[English](./README.md) | 简体中文

一个 npm 包，前端可以预览和下载，Node.js 后端可以生成文件或返回给接口。两个入口共用同一套 TypeScript 配置，支持三种码：标准码、放射状葵花码、图片半调码，导出 SVG 和 PNG。

**[在线体验 Playground →](https://huama-qr.vercel.app)**

```sh
npm i huama-qr
```

<p align="center">
  <img src="./examples/social-preview.png" alt="Huama QR：葵花码、渐变圆角码、半调图片码和手绘素描码" width="800" />
</p>

## 三种码类型

配置是按 `template` 区分的联合类型。每种码只接受自己的配置，传错 TypeScript 会直接报错：

| `template`            | 内容                     | 专属配置                                                        |
| --------------------- | ------------------------ | --------------------------------------------------------------- |
| `'sunflower'`（默认） | 60 字符以内的 HTTPS 链接 | `dotOption.type`（放射状样式）、`badge`、`badgeOption`          |
| `'square'`            | 任意文本                 | `dotOption.type`（方形样式）、`dotOption.snapPixels`、`qrOption` |
| `'halftone'`          | 任意文本                 | `halftoneOption`（必填，包含底图）、`qrOption`                  |

所有类型都支持 `backgroundOption`、`cornerFrameOption` / `cornerCenterOption`（定位角）、中心 Logo（`image`、`logoOption`）和下方文字（`title`、`description`、`textOption`）。

## 前端预览和下载

```html
<div id="qr"></div>
<button id="download" type="button">下载 PNG</button>
```

```js
import HuamaQr from 'huama-qr';

const qr = new HuamaQr({
  template: 'sunflower',
  data: 'https://example.com/coffee',
  size: 360,
  title: '山岚咖啡',
  badge: true,
});

await qr.append(document.querySelector('#qr'));

document.querySelector('#download').addEventListener('click', async () => {
  await qr.download({ name: 'coffee', extension: 'png' });
});
```

| 方法                                       | 作用                                                                                                                                                |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `update(patch)`                            | 改部分配置。嵌套配置浅合并，传 `null` 恢复默认（如 `cornerFrameOption: null`）。改专属配置或切换类型时要写 `template`，新类型不支持的配置会被丢弃。 |
| `setOption(option)`                        | 整体替换配置，适合绑定响应式表单。                                                                                                                  |
| `getRawData(ext)` / `toDataUrl(ext)`       | 返回 Blob / Data URL，`ext` 为 `'svg'` 或 `'png'`。                                                                                                 |
| `download({ name, extension, scale })`     | 下载文件，PNG 默认 2 倍像素。                                                                                                                       |
| `toSvg()` / `destroy()`                    | 返回 SVG 字符串 / 移除预览。                                                                                                                        |
| `applyExtension(fn)` / `deleteExtension()` | 自定义修改 SVG。                                                                                                                                    |

默认用 SVG 预览，设 `type: 'canvas'` 可切换到 Canvas。配置无效时 `update` / `setOption` 会同步抛错，并保留上一次的结果。

## 图片码（半调网点）

只有 `template: 'halftone'` 能上传底图。图片会被裁成正方形，再抖动成比码点细 3 倍的网点：每个码点中心的小点保存数据，周围 8 个点显示图片，定位角、校正图形等功能图形保持完整。

```js
const qr = new HuamaQr({
  template: 'halftone',
  data: 'https://example.com/coffee',
  halftoneOption: {
    image: 'data:image/jpeg;base64,...', // 必填：PNG / JPEG / WebP
    shape: 'circle',   // 网点形状：'square'（默认）或 'circle'
    opacity: 0.8,      // 图片网点的浓度，数据点始终不透明
    brightness: 1.25,  // 抖动前的亮度，默认 1.25
    contrast: 1.15,    // 抖动前的对比度，默认 1.15
  },
  dotOption: { color: '#1e293b' },          // 所有网点的颜色或渐变
  qrOption: { density: 8 },                 // 密度越大，网点越细
});
await qr.append(document.querySelector('#qr'));
```

<p align="center">
  <img src="./examples/halftone.png" alt="方点、圆点和透明背景的图片码" width="750" />
</p>

图片需要先解码：浏览器里等 `append()` / `update()` / `setOption()` 完成后再调用 `toSvg()`，导出方法会自动等待。图片码默认使用最高容错度 H。浅色图片更容易扫，可以调低 `opacity` 或调高 `brightness`。

## Node.js 后端生成

后端从 `huama-qr/node` 导入。SVG 可直接生成；PNG 需要先 `npm i sharp`。

```js
import { writeFile } from 'node:fs/promises';
import { getRawData, renderPng, renderSvg } from 'huama-qr/node';

const options = {
  template: 'square',
  data: 'https://example.com/coffee',
  size: 720,
  margin: 24,
  title: '山岚咖啡',
  description: '扫码查看菜单',
  textOption: { titleSize: 52, descriptionSize: 32 },
  dotOption: { type: 'rounded', color: '#17382a', snapPixels: true },
  cornerFrameOption: { type: 'rounded', color: '#203967' },
  cornerCenterOption: { type: 'dot', color: '#a0354c' },
  backgroundOption: { color: '#ffffff', round: 0.08 },
};

await writeFile('coffee.svg', renderSvg(options));
await writeFile('coffee.png', await renderPng(options));
```

- `renderSvg()` 同步返回字符串；`getRawData(option, 'svg' | 'png')` 和 `renderPng()` 返回 Buffer。
- 图片码要先解码底图，请用 `await getRawData(option, 'svg')`，或先 `await loadPicture(option)` 再调 `renderSvg()`。后端的 Logo 和底图都需要是 base64 Data URL。
- 文字默认按 `textOption.fontFamily` 优先并回退到 macOS / Windows / Linux 系统字体。精简 Linux/Docker 镜像没有中文字体时，可传入字体文件：`renderPng(options, { fontFile: './NotoSansSC-Regular.ttf' })`。

## 背景与透明

背景默认**透明**（`backgroundOption.color: 'transparent'`），SVG 和 PNG 都原生保留透明通道，不会补白底；如需纯色或圆角卡片背景，传入 `backgroundOption: { color: '#ffffff', round: 0.1 }` 即可（圆角外依然保持透明）。

## 样式

<p align="center">
  <img src="./examples/styling.png" alt="经典方形和渐变圆角" width="532" />
</p>

| 用途       | 配置                                                                                                                                                                                                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 风格预设   | 每种码有自己的预设：标准码 `classic`、`coffee`、`matcha`、`ocean`、`drawing`；葵花码 `classic`、`gold`、`matcha`；图片码 `classic`、`ocean`。写法 `{ template: 'square', preset: 'matcha', ... }`，具体字段仍可覆盖。预设都不设背景，所以默认透明。也导出 `QR_PRESETS` 与 `applyPreset()`。 |
| 尺寸与边距 | `size`、`width`、`height`、`margin`（设 `margin: 0` 可铺满）。                                                                                                                                                                                                                              |
| 标准码点阵 | `dotOption.type`：`square`、`rounded`、`extra-rounded`、`classy`、`classy-rounded`、`dots`、`dashes`、`drawing`。`snapPixels: true` 让码点对齐整像素。                                                                                                                                       |
| 葵花码点阵 | `dotOption.type`：`classic`、`dots`、`blocks`、`dashes`、`classy`、`classy-rounded`、`drawing`。                                                                                                                                                                                            |
| 定位角     | `cornerFrameOption` 控制外框，`cornerCenterOption` 控制中心点，`type` 可选 `square`、`rounded`、`extra-rounded`、`classy`、`classy-rounded`、`dot`。                                                                                                                                        |
| 颜色       | `dotOption`、定位角和 `backgroundOption` 都支持 `color` 或 `gradient`（`linear` / `radial`，`colorStops`，线性旋转用弧度）。                                                                                                                                                                |
| 中心 Logo  | `image` 接受 PNG、JPEG、WebP Data URL 或支持跨域的 HTTPS 图片。`logoOption` 可调 `size`、`shape`（`circle` / `square` / `rounded`）、外圈 `borderWidth` / `borderColor`（默认白色外圈，设 `0` 关闭）、`margin`、`hideBackgroundDots` 和 `embed`。                                           |
| 文字       | `title`、`description` 放在码下方，`textOption` 可调字号、颜色、字体、上间距（`marginTop`，可为负）和标题描述间距（`gap`）。                                                                                                                                                                |
| 标准码编码 | 标准码和图片码可用 `qrOption` 指定网格密度 `density`（`1`–`40`，`0` 自动）、编码 `mode` 和容错度 `tolerance`（`'L' \| 'M' \| 'Q' \| 'H'`）。`wifiPayload()`、`vcardPayload()`、`telPayload()`、`smsPayload()`、`mailtoPayload()` 可生成对应内容。                                          |

<p align="center">
  <img src="./examples/styles.png" alt="葵花码的放射线、圆点、方格和短划样式" width="988" />
</p>

### 葵花码右下角图标

`badge: false` 默认关闭（自动用放射线占满扇区），`badge: true` 使用内置链接图标，也可传自己的图片 Data URL。用 `badgeOption.size` 调整图标比例。更新时写明 `template: 'sunflower'`：

```js
await qr.update({ template: 'sunflower', badge: true });
```

<p align="center">
  <img src="./examples/badges.png" alt="葵花码无图标、内置图标和自定义图标" width="750" />
</p>

网页优先用 SVG。需要 PNG 时，可以按展示宽度的 2 倍导出，例如 360px 展示用 720px PNG。葵花链接码需要支持该格式的扫码器。微信官方小程序码由微信接口签发。

## 本地开发

```sh
npm ci
npm run dev   # http://localhost:4173
npm run check # 类型检查 + 构建 + 测试 + Playground 打包
```

MIT

# Huama QR · 花码

一个 npm 包，前端可以预览和下载，Node.js 后端可以生成文件或返回给接口。两个入口共用同一套 TypeScript 配置，支持标准方形码和放射状葵花码，导出 SVG、PNG、JPEG、WebP。

```sh
npm i huama-qr
```

<img src="https://raw.githubusercontent.com/luantaoliu/radial-qr-code/huama-qr-v1.0.0/examples/templates.png" alt="带中心 Logo 和文字的葵花码与标准方形码" width="696">

## 前端预览和下载

适用于 Vue、React 或 Vite 项目。从 `huama-qr` 导入即可，无需 `node:fs` 或 `sharp`。

准备容器和下载按钮：

```html
<div id="qr"></div>
<button id="download" type="button">下载 PNG</button>
```

在页面挂载后执行：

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

可用 `update(options)` 实时改配置，`getRawData(extension)` 返回 Blob，`toSvg()` 返回 SVG 字符串。默认用 SVG 预览，设 `type: 'canvas'` 可切换到 Canvas。自定义 SVG 可用 `applyExtension()`，用 `deleteExtension()` 移除。

## Node.js 后端生成

后端从 `huama-qr/node` 导入。SVG 可直接生成；如需 PNG、JPEG 或 WebP，先执行 `npm i sharp`。

```js
import { writeFile } from 'node:fs/promises';
import { renderSvg, getRawData } from 'huama-qr/node';

const options = {
  template: 'square',
  data: 'https://example.com/coffee',
  size: 720,
  margin: 24,
  title: '山岚咖啡',
  description: '扫码查看菜单',
  textOptions: { titleSize: 52, descriptionSize: 32 },
  dotsOptions: { type: 'rounded', color: '#17382a', roundSize: true },
  cornersSquareOptions: { type: 'rounded', color: '#203967' },
  cornersDotOptions: { type: 'dot', color: '#a0354c' },
};

await writeFile('coffee.svg', renderSvg(options));
await writeFile('coffee.png', await getRawData(options, 'png'));
```

`node:fs` 只负责写文件。接口可以直接返回 `renderSvg()` 得到的字符串，或 `getRawData()` 得到的 Buffer。后端导出位图时，中心 Logo 用 Data URL；渲染中文需要系统有中文字体。

## 三种样式怎么配

以下三张图用同一个网址、Logo 和标题。依次是经典方形、渐变圆角、圆形装饰。

<img src="https://raw.githubusercontent.com/luantaoliu/radial-qr-code/huama-qr-v1.0.0/examples/styling.png" alt="从左到右是经典方形、渐变圆角和圆形装饰" width="800">

| 效果 | 主要参数 |
| --- | --- |
| 经典方形 | `dotsOptions.type: 'square'` |
| 渐变圆角 | `dotsOptions.type: 'rounded'` 和 `dotsOptions.gradient`。定位角用 `cornersSquareOptions`、`cornersDotOptions` 分别配置。 |
| 圆形装饰 | `shape: 'circle'` 和 `dotsOptions.type: 'dots'`。图中的中心仍为标准方形码。 |

完整参数和 Logo 在 [示例脚本](https://github.com/luantaoliu/radial-qr-code/blob/huama-qr-v1.0.0/examples/generate-templates.mjs) 中。在仓库根目录运行 `npm ci && npm run build && node examples/generate-templates.mjs`，会在 `qr-output/` 生成三套 SVG、PNG 和一张对比图。

## 常用配置

| 用途 | 配置 |
| --- | --- |
| 模板和载荷 | `template: 'sunflower' \| 'square'`。葵花码默认启用，`data` 为 HTTPS 链接。方形码也可编码普通文字。 |
| 尺寸与形状 | `size`、`width`、`height`、`margin`。标准码可用 `shape: 'circle'` 加圆形装饰。 |
| 点阵 | `dotsOptions.type` 支持 `classic`、`dots`、`blocks`、`dashes`、`square`、`rounded`、`extra-rounded`、`classy`、`classy-rounded`。标准码可开启 `roundSize` 对齐像素。 |
| 定位角与配色 | `cornersSquareOptions` 控制外框，`cornersDotOptions` 控制中心点。两者与 `dotsOptions`、`backgroundOptions` 都支持 `color` 或 `gradient`。渐变可选 `linear`、`radial`，设置 `colorStops`，线性旋转用弧度。 |
| 中心 Logo | `image` 接受 PNG、JPEG、WebP Data URL 或支持跨域访问的 HTTPS 图片。`imageOptions` 可调尺寸、裁切形状、边距、遮点和嵌入方式。 |
| 文字 | `title`、`description` 放在码下方，`textOptions` 可分别调字号、颜色和字体。 |
| 标准码编码 | `qrOptions` 可指定版本 `typeNumber`、编码 `mode` 和纠错等级 `errorCorrectionLevel`。 |

<img src="https://raw.githubusercontent.com/luantaoliu/radial-qr-code/huama-qr-v1.0.0/examples/styles.png" alt="经典放射线、圆点、方块和短划" width="988">

### 葵花码右下角图标

`badge: false` 默认关闭，`badge: true` 使用内置链接图标，也可传自己的图片 Data URL。用 `badgeOptions.size` 调整图标比例。更新时显式指定 `template: 'sunflower'`，方形码传入角标配置会触发 TypeScript 错误。

```js
await qr.update({ template: 'sunflower', badge: true });
```

<img src="https://raw.githubusercontent.com/luantaoliu/radial-qr-code/huama-qr-v1.0.0/examples/badges.png" alt="葵花码无图标、内置图标和自定义图标" width="750">

网页优先用 SVG。需要 PNG 时，可以按展示宽度的 2 倍导出，例如 360px 展示用 720px PNG。葵花链接码需要支持该格式的扫码器。微信官方小程序码由微信接口签发。

## 从旧包迁移

原 `radial-qr-code@1.0.0` 仍可安装。迁移时安装 `huama-qr`，把前端导入改成 `huama-qr`，后端导入改成 `huama-qr/node`。二维码配置可以继续使用。

## 本地开发

```sh
npm ci
npm run build
npm run typecheck
npm test
```

API 参考 [qr-code-styling 文档](https://github.com/kozakdenys/qr-code-styling)。标准码编码使用 [node-qrcode](https://github.com/soldair/node-qrcode)。葵花码源自 Jiawei 门店码，并参考 [kuima-generator](https://github.com/AnglerS888/kuima-generator) 和[腾讯的设计说明](https://developer.cloud.tencent.com/article/1005027)。

MIT

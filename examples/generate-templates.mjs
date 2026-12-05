// npm i radial-qr-code sharp
// node generate-templates.mjs [output-directory]
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { renderPng, renderSvg } from 'radial-qr-code/node';

const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="60" fill="#153e34"/>
  <circle cx="60" cy="60" r="53" fill="none" stroke="#97a680" stroke-width="1" opacity=".55"/>
  <path d="M27 77 48 46l12 17 11-13 22 27" fill="none" stroke="#fff2d6" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M33 86h54" stroke="#97a680" stroke-width="2" stroke-linecap="round"/>
  <circle cx="76" cy="37" r="5" fill="#dfac68"/>
</svg>`;
const logo = await sharp(Buffer.from(logoSvg)).png().toBuffer();

const common = {
  template: 'square',
  data: 'https://example.com',
  size: 640,
  margin: 24,
  title: '山岚咖啡',
  image: `data:image/png;base64,${logo.toString('base64')}`,
  imageOptions: { shape: 'circle', size: 0.20 },
  backgroundOptions: { color: '#faf5e9' },
  textOptions: { titleSize: 44, descriptionSize: 23, titleColor: '#173c32', descriptionColor: '#5b6759' },
};

const examples = {
  'classic-square': {
    description: '经典方形',
    dotsOptions: { type: 'square', color: '#163c34', roundSize: true },
  },
  'rounded-gradient': {
    description: '渐变圆角',
    dotsOptions: {
      type: 'rounded',
      roundSize: true,
      gradient: {
        type: 'linear',
        rotation: Math.PI / 3,
        colorStops: [
          { offset: 0, color: '#153e32' },
          { offset: 1, color: '#283e5c' },
        ],
      },
    },
    cornersSquareOptions: { type: 'rounded', color: '#163c34' },
    cornersDotOptions: { type: 'rounded', color: '#425731' },
    backgroundOptions: { color: '#f5f6eb' },
  },
  'circle-decoration': {
    description: '圆形装饰',
    shape: 'circle',
    dotsOptions: { type: 'dots', color: '#223f52', roundSize: true },
    imageOptions: { shape: 'circle', size: 0.17 },
    backgroundOptions: { color: '#f0f5f3' },
  },
};

const output = resolve(process.argv[2] ?? 'qr-output');
await mkdir(output, { recursive: true });

const panels = await Promise.all(
  Object.entries(examples).map(async ([name, variant]) => {
    const options = { ...common, ...variant };
    const png = await renderPng(options);
    await Promise.all([
      writeFile(join(output, `${name}.png`), png),
      writeFile(join(output, `${name}.svg`), renderSvg(options)),
    ]);
    return png;
  }),
);

const { width, height } = await sharp(panels[0]).metadata();
const gap = 18;
await sharp({
  create: { width: panels.length * (width + gap) + gap, height: height + gap * 2, channels: 3, background: '#ffffff' },
})
  .composite(panels.map((input, index) => ({ input, left: gap + index * (width + gap), top: gap })))
  .png()
  .toFile(join(output, 'templates.png'));

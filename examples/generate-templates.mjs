// Regenerates the README images.
// npm run build && node examples/generate-templates.mjs [output-directory]
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { renderPng } from 'huama-qr/node';

const svgToDataUrl = async (svg, format = 'png') =>
  `data:image/${format};base64,${(await sharp(Buffer.from(svg))[format]().toBuffer()).toString('base64')}`;

const logo = await svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 120 120">
  <circle cx="60" cy="60" r="60" fill="#153e34"/>
  <circle cx="60" cy="60" r="53" fill="none" stroke="#97a680" stroke-width="1" opacity=".55"/>
  <path d="M27 77 48 46l12 17 11-13 22 27" fill="none" stroke="#fff2d6" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M33 86h54" stroke="#97a680" stroke-width="2" stroke-linecap="round"/>
  <circle cx="76" cy="37" r="5" fill="#dfac68"/>
</svg>`);
const star = await svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24">
  <circle cx="12" cy="12" r="12" fill="#a63446"/>
  <path d="m12 5 2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7L5.2 10l4.7-.7z" fill="#fff6e5"/>
</svg>`);
const picture = await svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 240 240">
  <rect width="240" height="240" fill="#f3f4f6"/>
  <path d="M52 108 L44 46 L94 78 Q120 68 146 78 L196 46 L188 108 Q206 142 192 184 Q170 218 120 218 Q70 218 48 184 Q34 142 52 108 Z" fill="#374151"/>
  <path d="M62 96 L57 62 L88 82 Z M178 96 L183 62 L152 82 Z" fill="#9ca3af"/>
  <ellipse cx="120" cy="162" rx="46" ry="38" fill="#d1d5db"/>
  <ellipse cx="88" cy="134" rx="18" ry="13" fill="#ffffff"/>
  <ellipse cx="152" cy="134" rx="18" ry="13" fill="#ffffff"/>
  <circle cx="88" cy="134" r="8" fill="#111827"/>
  <circle cx="152" cy="134" r="8" fill="#111827"/>
  <path d="M111 154 L129 154 L120 165 Z" fill="#111827"/>
</svg>`, 'jpeg');

const data = 'https://example.com';
const caption = {
  size: 640,
  margin: 24,
  title: '山岚咖啡',
  textOption: { titleSize: 44, descriptionSize: 23, titleColor: '#173c32', descriptionColor: '#5b6759' },
};
// Preset panels keep the preset's own caption colors.
const presetCaption = { ...caption, textOption: { titleSize: 44, descriptionSize: 23 } };
const green = { color: '#163c34' };

const sheets = {
  // Three templates, same content.
  templates: [
    { ...caption, template: 'sunflower', data, description: '葵花码', image: logo, dotOption: { type: 'classic', ...green } },
    { ...caption, template: 'square', data, description: '标准码', image: logo, dotOption: { type: 'square', snapPixels: true, ...green } },
    {
      ...caption, template: 'halftone', data, description: '图片码', dotOption: green,
      halftoneOption: { image: picture },
    },
  ],
  // Square code styling.
  styling: [
    { ...caption, template: 'square', data, description: '经典方形', image: logo, logoOption: { size: 0.2 }, dotOption: { type: 'square', snapPixels: true, ...green } },
    {
      ...caption, template: 'square', data, description: '渐变圆角', image: logo, logoOption: { size: 0.2 },
      dotOption: {
        type: 'rounded',
        snapPixels: true,
        gradient: {
          type: 'linear',
          rotation: Math.PI / 3,
          colorStops: [{ offset: 0, color: '#153e32' }, { offset: 1, color: '#283e5c' }],
        },
      },
      cornerFrameOption: { type: 'rounded', color: '#163c34' },
      cornerCenterOption: { type: 'rounded', color: '#425731' },
    },
  ],
  // Sunflower dot styles.
  styles: [
    ['classic', '#163c34'], ['dots', '#2b3a82'], ['blocks', '#6d2647'], ['dashes', '#7a4520'],
  ].map(([type, color]) => ({ data, size: 480, margin: 20, dotOption: { type, color } })),
  // Sunflower corner badges.
  badges: [[false, '无图标'], [true, '内置图标'], [star, '自定义图标']].map(([badge, title]) => ({
    ...caption, data, title, badge, dotOption: { type: 'classic', ...green },
  })),
  // Halftone codes: square and circle screen dots, and a transparent background.
  halftone: [
    { ...presetCaption, template: 'halftone', preset: 'classic', data, description: '方点', halftoneOption: { image: picture } },
    { ...presetCaption, template: 'halftone', preset: 'ocean', data, description: '圆点', halftoneOption: { image: picture } },
    {
      ...presetCaption, template: 'halftone', preset: 'ocean', data, description: '透明背景 · 图片浓度 0.5',
      backgroundOption: { color: 'transparent' }, halftoneOption: { image: picture, opacity: 0.5 },
    },
  ],
};

const output = resolve(process.argv[2] ?? 'qr-output');
await mkdir(output, { recursive: true });

const gap = 18;
for (const [name, options] of Object.entries(sheets)) {
  const panels = await Promise.all(options.map((option) => renderPng(option)));
  const sizes = await Promise.all(panels.map((panel) => sharp(panel).metadata()));
  const height = Math.max(...sizes.map((size) => size.height));
  let left = gap;
  const layers = panels.map((input, index) => {
    const layer = { input, left, top: gap };
    left += sizes[index].width + gap;
    return layer;
  });
  await sharp({ create: { width: left, height: height + gap * 2, channels: 4, background: '#eef0f2' } })
    .composite(layers)
    .png()
    .toFile(join(output, `${name}.png`));
  console.log(`${name}.png`);
}

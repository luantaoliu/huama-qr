import assert from 'node:assert/strict';
import test from 'node:test';

import jsQR from 'jsqr';
import QRCode from 'qrcode';
import sharp from 'sharp';
import RadialQrCode, { renderSvg } from 'radial-qr-code';
import { getRawData, renderPng } from 'radial-qr-code/node';

const data = 'https://example.com/coffee';
const image = await sharp({
  create: { width: 10, height: 10, channels: 3, background: '#e16439' },
}).png().toBuffer();
const imageUrl = `data:image/png;base64,${image.toString('base64')}`;

test('supports four different styles for the same URL', () => {
  const codes = ['classic', 'dots', 'blocks', 'dashes'].map((type) =>
    renderSvg({ data, dotsOptions: { type } }),
  );
  assert.equal(new Set(codes).size, 4);
  assert.match(codes[0], /stroke-linecap="round"/);
  assert.match(codes[1], /r="4.65"/);
  assert.match(codes[2], /rx="0"/);
  assert.match(codes[3], /rx="3.25"/);
});

test('handles compact and UTF-8 URLs and rejects unsupported data', () => {
  assert.doesNotThrow(() => renderSvg({ data: 'https://example.com/' + 'a'.repeat(30) }));
  assert.doesNotThrow(() => renderSvg({ data: 'https://例子.test/中文' }));
  assert.throws(() => renderSvg({ data: 'https://example.com/' + 'a'.repeat(100) }), RangeError);
  assert.throws(() => renderSvg({ data: 'http://example.com' }), TypeError);
  assert.throws(() => renderSvg({ data: 'https://user:pass@example.com' }), TypeError);
});

test('updates nested options and keeps the previous result after a failed update', async () => {
  const qr = new RadialQrCode({ data, dotsOptions: { color: '#123456' } });
  qr.update({ dotsOptions: { type: 'dots' } });
  const updated = qr.toSvg();
  assert.match(updated, /fill="#123456"/);
  assert.match(updated, /r="4.65"/);
  assert.throws(() => qr.update({ data: 'invalid' }), TypeError);
  assert.equal(qr.toSvg(), updated);
  assert.equal(await (await qr.getRawData()).text(), updated);
});

test('validates SVG inputs and uses distinct clip IDs for separate instances', () => {
  assert.throws(() => renderSvg({ data, image: 'data:image/svg+xml;base64,PHN2Zz4=' }), TypeError);
  assert.throws(() => renderSvg({ data, dotsOptions: { color: '#fff" onload="a' } }), TypeError);
  assert.throws(() => renderSvg({ data, imageOptions: { size: 0.35 } }), RangeError);
  const first = renderSvg({ data, image: imageUrl, badge: imageUrl });
  const second = renderSvg({ data, image: imageUrl });
  assert.notEqual(first.match(/<clipPath id="([^"]+)"/)[1], second.match(/<clipPath id="([^"]+)"/)[1]);
});

test('rasterizes a square PNG with the requested dimensions and embedded logo', async () => {
  const buffer = await renderPng({ data, size: 320, margin: 12, image: imageUrl });
  const { data: pixels, info } = await sharp(buffer).removeAlpha().raw().toBuffer({
    resolveWithObject: true,
  });
  assert.equal(info.width, 320);
  assert.equal(info.height, 320);
  const center = (info.width * 160 + 160) * info.channels;
  assert.deepEqual([...pixels.subarray(center, center + 3)], [225, 100, 57]);
});

test('decodes a standard square code with a large logo and wrapped captions', async () => {
  const data = 'https://example.com/product/' + 'coffee-and-tea-'.repeat(16);
  const buffer = await renderPng({
    template: 'square',
    data,
    size: 640,
    title: '门店扫码点单',
    description: 'See the menu & order your favorite drink. '.repeat(4),
    textOptions: { titleSize: 48, descriptionSize: 26 },
    image: imageUrl,
    imageOptions: { size: 0.34, shape: 'square' },
  });
  const { data: pixels, info } = await sharp(buffer).ensureAlpha().raw().toBuffer({
    resolveWithObject: true,
  });
  assert.equal(info.width, 640);
  assert.ok(info.height > 750);
  const decoded = jsQR(new Uint8ClampedArray(pixels), info.width, info.height);
  assert.equal(decoded?.data, data);
});

test('escapes captions, updates their sizes and restores a square image when removed', () => {
  const qr = new RadialQrCode({
    data, title: '<咖啡 & 茶>', description: 'First line\nSecond line',
    textOptions: { titleSize: 50, descriptionSize: 34 },
    image: imageUrl, imageOptions: { size: 0.2 },
  });
  const first = qr.toSvg();
  assert.match(first, /&lt;咖啡 &amp; 茶&gt;/);
  assert.match(first, /font-size="50"/);
  assert.match(first, /font-size="34"/);
  assert.match(first, /r="60"/);
  assert.equal(first.match(/<tspan/g).length, 3);
  qr.update({ template: 'square', textOptions: { descriptionSize: 25 } });
  assert.match(qr.toSvg(), /font-size="50"/);
  assert.match(qr.toSvg(), /font-size="25"/);
  qr.update({ title: null, description: null, image: null });
  assert.match(qr.toSvg(), /width="600" height="600"/);
  assert.doesNotMatch(qr.toSvg(), /<text |<image /);
});

test('switches between no badge, the built-in icon and a resizable custom badge', () => {
  const qr = new RadialQrCode({ data, badge: false });
  assert.doesNotMatch(qr.toSvg(), /<image |stroke-width="1.9"/);
  qr.update({ template: 'sunflower', badge: true, badgeOptions: { size: 0.12 } });
  assert.match(qr.toSvg(), /cx="476" cy="476" r="36"/);
  assert.match(qr.toSvg(), /stroke-width="1.9"/);
  qr.update({ template: 'sunflower', badge: imageUrl });
  assert.match(qr.toSvg(), /<image href="data:image\/png;base64,[^"]+" x="440" y="440" width="72"/);
  qr.update({ template: 'sunflower', badge: false });
  assert.doesNotMatch(qr.toSvg(), /<image |stroke-width="1.9"/);
});

test('square codes ignore corner badges and switching templates restores a sunflower badge', () => {
  const squareOptions = { template: 'square', data, title: '菜单' };
  const square = renderSvg(squareOptions);
  for (const badge of [true, imageUrl]) {
    assert.equal(renderSvg({ ...squareOptions, badge }), square);
  }

  const qr = new RadialQrCode({ data, badge: true });
  assert.match(qr.toSvg(), /stroke-width="1.9"/);
  qr.update({ template: 'square' });
  assert.equal(qr.toSvg(), renderSvg({ template: 'square', data }));
  qr.update({ template: 'sunflower' });
  assert.match(qr.toSvg(), /stroke-width="1.9"/);
});

test('renders a rectangular gradient card with independent finder styles and standard QR settings', async () => {
  const options = {
    template: 'square', data: '1234567890', width: 480, height: 330, margin: 12,
    title: 'Scan this code',
    qrOptions: { mode: 'Numeric', typeNumber: 3, errorCorrectionLevel: 'Q' },
    dotsOptions: {
      type: 'rounded', roundSize: true,
      gradient: { type: 'linear', rotation: Math.PI / 4, colorStops: [
        { offset: 0, color: '#142d29' }, { offset: 1, color: '#152a56' },
      ] },
    },
    cornersSquareOptions: { color: '#17382a', type: 'rounded' },
    cornersDotOptions: { color: '#142533', type: 'dot' },
    backgroundOptions: { gradient: { type: 'radial', colorStops: [
      { offset: 0, color: '#ffffff' }, { offset: 1, color: '#edf1f3' },
    ] } },
  };
  const svg = renderSvg(options);
  assert.match(svg, /width="480"/);
  assert.match(svg, /linearGradient/);
  assert.match(svg, /radialGradient/);
  assert.match(svg, /fill="#142533"/);

  const { data: pixels, info } = await sharp(await renderPng(options)).ensureAlpha()
    .raw().toBuffer({ resolveWithObject: true });
  assert.equal(info.width, 480);
  assert.ok(info.height > 330);
  assert.equal(jsQR(new Uint8ClampedArray(pixels), info.width, info.height)?.data, options.data);
  assert.throws(() => renderSvg({ ...options, data: 'not numeric' }), /Numeric/);
  assert.doesNotThrow(() => renderSvg({
    template: 'square', data: '漢字', qrOptions: { mode: 'Kanji' },
  }));
});

test('exports all formats and keeps a circular decoration outside the QR quiet zone', async () => {
  const options = { template: 'square', data, size: 420, shape: 'circle' };
  assert.match(renderSvg(options), /<circle/);
  for (const extension of ['png', 'jpeg', 'webp']) {
    const file = await getRawData(options, extension);
    assert.equal((await sharp(file).metadata()).format, extension);
  }
  const { data: pixels, info } = await sharp(await renderPng(options)).ensureAlpha()
    .raw().toBuffer({ resolveWithObject: true });
  assert.equal(jsQR(new Uint8ClampedArray(pixels), info.width, info.height)?.data, data);
});

test('rounds the origin and keeps adjoining curved QR modules free of seams', async () => {
  const width = 241;
  const height = 200;
  const margin = 5.5;
  const { modules } = QRCode.create(data, { errorCorrectionLevel: 'M' });
  const side = height - margin * 2;
  const cell = Math.floor(side / (modules.size + 8));
  const padding = (side - (modules.size + 8) * cell) / 2 + 4 * cell;
  const left = Math.round((width - side) / 2 + padding);
  const top = Math.round(margin + padding);
  const darkGroup = Array.from({ length: modules.size - 1 }, (_, index) => index)
    .flatMap((row) => Array.from({ length: modules.size - 1 }, (_, column) => [row, column]))
    .find(([row, column]) => [[row, column], [row, column + 1], [row + 1, column], [row + 1, column + 1]]
      .every(([row, column]) => modules.get(row, column) && !modules.isReserved(row, column)));
  assert.ok(darkGroup);

  const png = await renderPng({
    data, width, height, margin, template: 'square', dotsOptions: { type: 'classy-rounded', roundSize: true },
  });
  const { data: pixels, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const [row, column] = darkGroup;
  for (const y of [top + (row + 1) * cell - 1, top + (row + 1) * cell]) {
    for (const x of [left + (column + 1) * cell - 1, left + (column + 1) * cell]) {
      const pixel = (y * info.width + x) * info.channels;
      assert.deepEqual([...pixels.subarray(pixel, pixel + 3)], [0, 0, 0]);
    }
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';

import sharp from 'sharp';
import RadialQrCode, { renderSvg } from 'radial-qr-code';
import { renderPng } from 'radial-qr-code/node';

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

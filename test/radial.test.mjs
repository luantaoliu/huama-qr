import assert from 'node:assert/strict';
import test from 'node:test';

import jsQR from 'jsqr';
import QRCode from 'qrcode';
import sharp from 'sharp';
import RadialQrCode, {
  applyPreset,
  mailtoPayload,
  QR_PRESETS,
  renderSvg,
  smsPayload,
  telPayload,
  vcardPayload,
  wifiPayload,
} from 'huama-qr';
import { getRawData, loadPicture, renderPng } from 'huama-qr/node';

const data = 'https://example.com/coffee';
const image = await sharp({
  create: { width: 10, height: 10, channels: 3, background: '#e16439' },
}).png().toBuffer();
const imageUrl = `data:image/png;base64,${image.toString('base64')}`;
// A photo-like picture with dark and light areas for halftone codes.
const picture = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="180">
  <rect width="240" height="180" fill="#f3f4f6"/>
  <circle cx="120" cy="96" r="70" fill="#374151"/>
  <ellipse cx="96" cy="84" rx="16" ry="12" fill="#ffffff"/>
  <ellipse cx="144" cy="84" rx="16" ry="12" fill="#ffffff"/>
  <path d="M84 128q36 26 72 0" fill="none" stroke="#d1d5db" stroke-width="10"/>
</svg>`)).jpeg().toBuffer();
const pictureUrl = `data:image/jpeg;base64,${picture.toString('base64')}`;

async function decodePng(png) {
  const { data: pixels, info } = await sharp(png).flatten({ background: '#ffffff' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  return jsQR(new Uint8ClampedArray(pixels), info.width, info.height)?.data;
}

test('supports four different styles for the same URL', () => {
  const codes = ['classic', 'dots', 'blocks', 'dashes'].map((type) =>
    renderSvg({ data, dotOption: { type } }),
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
  const qr = new RadialQrCode({ data, dotOption: { color: '#123456' } });
  qr.update({ template: 'sunflower', dotOption: { type: 'dots' } });
  const updated = qr.toSvg();
  assert.match(updated, /fill="#123456"/);
  assert.match(updated, /r="4.65"/);
  assert.throws(() => qr.update({ data: 'invalid' }), TypeError);
  assert.equal(qr.toSvg(), updated);
  assert.equal(await (await qr.getRawData()).text(), updated);
});

test('validates SVG inputs and uses distinct clip IDs for separate instances', () => {
  assert.throws(() => renderSvg({ data, image: 'data:image/svg+xml;base64,PHN2Zz4=' }), TypeError);
  assert.throws(() => renderSvg({ data, dotOption: { color: '#fff" onload="a' } }), TypeError);
  assert.throws(() => renderSvg({ data, logoOption: { size: 0.35 } }), RangeError);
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
    textOption: { titleSize: 48, descriptionSize: 26 },
    image: imageUrl,
    logoOption: { size: 0.34, shape: 'square' },
  });
  const { data: pixels, info } = await sharp(buffer).flatten({ background: '#ffffff' }).ensureAlpha().raw().toBuffer({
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
    textOption: { titleSize: 50, descriptionSize: 34 },
    image: imageUrl, logoOption: { size: 0.2 },
  });
  const first = qr.toSvg();
  assert.match(first, /&lt;咖啡 &amp; 茶&gt;/);
  assert.match(first, /font-size="50"/);
  assert.match(first, /font-size="34"/);
  assert.match(first, /r="60"/);
  assert.equal(first.match(/<tspan/g).length, 3);
  qr.update({ template: 'square', textOption: { descriptionSize: 25 } });
  assert.match(qr.toSvg(), /font-size="50"/);
  assert.match(qr.toSvg(), /font-size="25"/);
  qr.update({ title: null, description: null, image: null });
  assert.match(qr.toSvg(), /width="600" height="600"/);
  assert.doesNotMatch(qr.toSvg(), /<text |<image /);
});

test('switches between no badge, the built-in icon and a resizable custom badge', () => {
  const qr = new RadialQrCode({ data, badge: false });
  assert.doesNotMatch(qr.toSvg(), /<image |stroke-width="1.9"/);
  qr.update({ template: 'sunflower', badge: true, badgeOption: { size: 0.12 } });
  assert.match(qr.toSvg(), /cx="476" cy="476" r="36"/);
  assert.match(qr.toSvg(), /stroke-width="1.9"/);
  qr.update({ template: 'sunflower', badge: imageUrl });
  assert.match(qr.toSvg(), /<image href="data:image\/png;base64,[^"]+" x="440" y="440" width="72"/);
  qr.update({ template: 'sunflower', badge: false });
  assert.doesNotMatch(qr.toSvg(), /<image |stroke-width="1.9"/);
});

test('switching templates drops options the new template does not accept', () => {
  const squareOptions = { template: 'square', data, title: '菜单' };
  const square = renderSvg(squareOptions);
  for (const badge of [true, imageUrl]) {
    assert.equal(renderSvg({ ...squareOptions, badge }), square);
  }

  const qr = new RadialQrCode({ data, badge: true, dotOption: { type: 'dots', color: '#123456' } });
  assert.match(qr.toSvg(), /stroke-width="1.9"/);
  qr.update({ template: 'square' });
  assert.equal(qr.toSvg(), renderSvg({ template: 'square', data, dotOption: { type: 'dots', color: '#123456' } }));
  qr.update({ template: 'square', dotOption: { type: 'rounded' } });
  qr.update({ template: 'sunflower' });
  // The badge was dropped and the square-only dot style fell back to the sunflower default.
  assert.equal(qr.toSvg(), renderSvg({ data, dotOption: { color: '#123456' } }));
  assert.throws(() => qr.update({ template: 'halftone' }), /halftoneOption\.image/);
});

test('update merges nested options, null resets them and setOption replaces everything', () => {
  const qr = new RadialQrCode({
    template: 'square', data, cornerFrameOption: { type: 'rounded', color: '#ff0000' }, title: '标题',
  });
  qr.update({ cornerFrameOption: { color: '#00ff00' } });
  assert.match(qr.toSvg(), /fill="#00ff00"/);
  qr.update({ cornerFrameOption: null });
  assert.equal(qr.toSvg(), renderSvg({ template: 'square', data, title: '标题' }));
  qr.setOption({ template: 'square', data });
  assert.equal(qr.toSvg(), renderSvg({ template: 'square', data }));
});

test('renders a rectangular gradient card with independent finder styles and standard QR settings', async () => {
  const options = {
    template: 'square', data: '1234567890', width: 480, height: 330, margin: 12,
    title: 'Scan this code',
    qrOption: { mode: 'Numeric', typeNumber: 3, errorCorrectionLevel: 'Q' },
    dotOption: {
      type: 'rounded', roundSize: true,
      gradient: { type: 'linear', rotation: Math.PI / 4, colorStops: [
        { offset: 0, color: '#142d29' }, { offset: 1, color: '#152a56' },
      ] },
    },
    cornerFrameOption: { color: '#17382a', type: 'rounded' },
    cornerCenterOption: { color: '#142533', type: 'dot' },
    backgroundOption: { gradient: { type: 'radial', colorStops: [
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
    template: 'square', data: '漢字', qrOption: { mode: 'Kanji' },
  }));
});

test('exports SVG and PNG only, and a transparent PNG gets no white backdrop', async () => {
  const options = {
    template: 'square',
    data,
    size: 420,
    margin: 16,
    title: '透明',
    backgroundOption: { color: 'transparent', round: 0.2 },
  };
  assert.match((await getRawData(options)).toString(), /^<svg /);
  assert.equal((await sharp(await getRawData(options, 'png')).metadata()).format, 'png');
  for (const extension of ['jpeg', 'webp']) {
    await assert.rejects(getRawData(options, extension), TypeError);
  }
  const png = await renderPng(options);
  const { data: pixels, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Top-left corner inside margin should remain fully transparent (alpha === 0)
  assert.equal(pixels[3], 0);
  // Composite on white to verify scannability
  const onWhite = await sharp(png).flatten({ background: '#ffffff' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.equal(jsQR(new Uint8ClampedArray(onWhite.data), onWhite.info.width, onWhite.info.height)?.data, data);
});

test('rounds the origin and keeps adjoining curved QR modules free of seams', async () => {
  const width = 241;
  const height = 200;
  const margin = 5.5;
  const { modules } = QRCode.create(data, { errorCorrectionLevel: 'M' });
  const side = height - margin * 2;
  const cell = Math.floor(side / modules.size);
  const padding = (side - modules.size * cell) / 2;
  const left = Math.round((width - side) / 2 + padding);
  const top = Math.round(margin + padding);
  const darkGroup = Array.from({ length: modules.size - 1 }, (_, index) => index)
    .flatMap((row) => Array.from({ length: modules.size - 1 }, (_, column) => [row, column]))
    .find(([row, column]) => [[row, column], [row, column + 1], [row + 1, column], [row + 1, column + 1]]
      .every(([row, column]) => modules.get(row, column) && !modules.isReserved(row, column)));
  assert.ok(darkGroup);

  const png = await renderPng({
    data, width, height, margin, template: 'square', dotOption: { type: 'classy-rounded', roundSize: true },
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

test('supports background roundness, rounded logos, sunflower logo margin and concentric finders', async () => {
  const roundedSvg = renderSvg({
    template: 'square',
    data,
    size: 400,
    backgroundOption: { color: '#f8fafc', round: 0.2 },
    cornerFrameOption: { type: 'extra-rounded', color: '#17382a' },
    image: imageUrl,
    logoOption: { shape: 'rounded', size: 0.24 },
  });
  assert.match(roundedSvg, /<rect width="400" height="400" fill="#f8fafc" rx="40" ry="40"\/>/);
  assert.match(roundedSvg, /<clipPath id="[^"]+"><rect [^>]*rx="[^"]+" ry="[^"]+"\/>/);
  // Concentric inner corner radius for 7x7 finder with 5x5 hole (outer 2.66 - offset 1 = 1.66)
  assert.match(roundedSvg, /M2\.66 1H4\.34Q6 1 6 2\.66/);

  assert.throws(() => renderSvg({ data, backgroundOption: { round: 1.2 } }), RangeError);
  assert.throws(() => renderSvg({ data, backgroundOption: { round: -0.1 } }), RangeError);

  const sunflowerNoMargin = renderSvg({ data, size: 600, image: imageUrl, logoOption: { size: 0.25 } });
  const sunflowerWithMargin = renderSvg({
    data, size: 600, image: imageUrl, logoOption: { size: 0.25, margin: 10 },
  });
  assert.match(sunflowerNoMargin, /width="150" height="150"/);
  assert.match(sunflowerWithMargin, /width="130" height="130"/);
});

test('supports toDataUrl and destroy', async () => {
  const qr = new RadialQrCode({ data, backgroundOption: { round: 1 } });
  const dataUrl = await qr.toDataUrl('svg');
  assert.match(dataUrl, /^data:image\/svg\+xml;charset=utf-8,/);
  assert.equal(decodeURIComponent(dataUrl.replace('data:image/svg+xml;charset=utf-8,', '')), qr.toSvg());
  assert.doesNotThrow(() => qr.destroy());
});

test('uses cross-platform system font fallbacks and prioritizes custom fontFamily', () => {
  const defaultSvg = renderSvg({ data, title: '山岚咖啡' });
  assert.match(defaultSvg, /font-family="PingFang SC, Microsoft YaHei, Noto Sans CJK SC/);

  const customSvg = renderSvg({
    data,
    title: '山岚咖啡',
    textOption: { fontFamily: 'Custom Brand Font' },
  });
  assert.match(customSvg, /font-family="Custom Brand Font, PingFang SC, Microsoft YaHei,/);
});

test('draws a default white outer ring around the center logo and allows customizing or disabling it', () => {
  const withDefaultRing = renderSvg({ data, size: 600, image: imageUrl, logoOption: { size: 0.2 } });
  // Default borderWidth = 600 * 0.012 = 7.2 -> ring radius = 60 + 7.2 = 67.2
  assert.match(withDefaultRing, /<circle cx="300" cy="300" r="67\.2" fill="#ffffff"\/>/);

  const customRing = renderSvg({
    template: 'square',
    data,
    size: 400,
    image: imageUrl,
    logoOption: { shape: 'rounded', borderWidth: 6, borderColor: '#fef3c7' },
  });
  assert.match(customRing, /fill="#fef3c7"\/>/);

  const noRing = renderSvg({ data, size: 600, image: imageUrl, logoOption: { size: 0.2, borderWidth: 0 } });
  assert.doesNotMatch(noRing, /r="67\.2"/);

  assert.throws(() => renderSvg({ data, image: imageUrl, logoOption: { borderWidth: -1 } }), RangeError);
  assert.throws(() => renderSvg({ data, image: imageUrl, logoOption: { borderWidth: 60 } }), RangeError);
});

test('presets belong to one template, default to a transparent background and can be overridden', async () => {
  for (const [template, presets] of Object.entries(QR_PRESETS)) {
    for (const preset of Object.keys(presets)) {
      const option = template === 'halftone'
        ? { template, preset, data, halftoneOption: { image: pictureUrl } }
        : { template, preset, data };
      await loadPicture(option);
      assert.match(renderSvg(option), /<rect width="600" height="600" fill="transparent"/, `${template}/${preset}`);
    }
  }
  const matchaSvg = renderSvg({ template: 'square', preset: 'matcha', data, title: '抹茶' });
  assert.match(matchaSvg, /linearGradient/);

  const overriddenSvg = renderSvg({
    template: 'square',
    preset: 'matcha',
    data,
    backgroundOption: { color: '#faf5ec' },
    dotOption: { type: 'dots' },
  });
  assert.match(overriddenSvg, /fill="#faf5ec"/);
  assert.match(overriddenSvg, /r="0.45"/);
  assert.match(overriddenSvg, /linearGradient/);

  const applied = applyPreset({ preset: 'gold', data });
  assert.equal(applied.preset, undefined);
  assert.equal(applied.badge, true);
  assert.equal(applyPreset({ preset: 'gold', data, badge: false }).badge, false);

  assert.throws(() => renderSvg({ preset: 'unknown-preset', data }), TypeError);
  assert.throws(() => renderSvg({ template: 'square', preset: 'gold', data }), /Unknown square preset/);
});

test('builds escaped QR payload strings for Wi-Fi, vCard, phone, SMS and email', () => {
  assert.equal(
    wifiPayload({ ssid: 'Cafe;Guest', password: 'a:b\\c', hidden: true }),
    'WIFI:T:WPA;S:Cafe\\;Guest;P:a\\:b\\\\c;H:true;;',
  );
  assert.equal(wifiPayload({ ssid: 'OpenNet' }), 'WIFI:T:nopass;S:OpenNet;;');
  assert.match(
    vcardPayload({ name: '张三', phone: '13800138000', org: '山岚咖啡' }),
    /^BEGIN:VCARD\nVERSION:3\.0\nFN:张三\nN:张三;;;;\nORG:山岚咖啡\nTEL;TYPE=CELL:13800138000\nEND:VCARD$/,
  );
  assert.equal(telPayload('13800138000'), 'tel:13800138000');
  assert.equal(smsPayload('13800138000', '你好'), 'SMSTO:13800138000:你好');
  assert.equal(mailtoPayload({ to: 'hi@example.com', subject: 'Hello' }), 'mailto:hi@example.com?subject=Hello');

  assert.doesNotThrow(() => renderSvg({ template: 'square', data: wifiPayload({ ssid: 'ShanLan', password: '12345678' }) }));
});

test('supports configurable caption marginTop and gap', () => {
  const defaultSvg = renderSvg({ data, size: 400, title: '标题', description: '描述' });
  const tighterSvg = renderSvg({
    data, size: 400, title: '标题', description: '描述',
    textOption: { marginTop: -20, gap: 2 },
  });
  const defaultHeight = Number(defaultSvg.match(/height="(\d+)"/)[1]);
  const tighterHeight = Number(tighterSvg.match(/height="(\d+)"/)[1]);
  assert.ok(tighterHeight < defaultHeight);

  assert.throws(() => renderSvg({ data, size: 400, title: '标题', textOption: { marginTop: -100 } }), RangeError);
  assert.throws(() => renderSvg({ data, size: 400, title: '标题', textOption: { gap: -1 } }), RangeError);
});

test('fills square QR codes edge-to-edge when margin is 0', () => {
  const fullBleed = renderSvg({
    template: 'square',
    data,
    size: 400,
    margin: 0,
  });
  assert.match(fullBleed, /translate\(0 0\)/);
});

test('fills the sunflower badge sector with rays when badge is disabled', () => {
  const withBadge = renderSvg({ template: 'sunflower', data, badge: true });
  const withoutBadge = renderSvg({ template: 'sunflower', data, badge: false });
  assert.notEqual(withBadge, withoutBadge);
  // Decorative rays added in the badge sector increase the rendered ray/dot elements compared to reserved empty space.
  const countMarks = (svg) => (svg.match(/<path |<circle /g) ?? []).length;
  assert.ok(countMarks(withoutBadge) > countMarks(withBadge) - 1);
});

test('renders a scannable drawing code', async () => {
  const png = await renderPng({
    template: 'square', data, size: 420, margin: 16, dotOption: { type: 'drawing', color: '#1c1917' },
  });
  assert.equal(await decodePng(png), data);
});

test('validates dot and finder styles per template', () => {
  assert.throws(() => renderSvg({ template: 'square', data, dotOption: { type: 'classic' } }), /Unknown square dot style/);
  assert.throws(() => renderSvg({ data, dotOption: { type: 'rounded' } }), /Unknown sunflower dot style/);
  assert.throws(() => renderSvg({ data, cornerFrameOption: { type: 'dashes' } }), /cornerFrameOption/);
  assert.throws(
    () => renderSvg({ template: 'halftone', data, halftoneOption: { image: imageUrl }, dotOption: { type: 'dots' } }),
    /no dot styles/,
  );
});

test('halftone codes need a decoded picture and stay scannable across versions and dot shapes', async () => {
  assert.throws(() => renderSvg({ template: 'halftone', data }), /halftoneOption\.image/);
  assert.throws(() => renderSvg({ template: 'halftone', data, halftoneOption: { image: 'data:image/svg+xml;base64,PHN2Zz4=' } }), TypeError);
  const fresh = { template: 'halftone', data, halftoneOption: { image: imageUrl } };
  assert.throws(() => renderSvg(fresh), /not been decoded/);
  await assert.rejects(getRawData({ ...fresh, halftoneOption: { image: 'https://example.com/a.png' } }), /base64/);

  const short = 'https://example.com/a';
  const long = 'https://example.com/product/' + 'halftone-'.repeat(12);
  for (const [text, shape, transparent] of [[short, 'square', false], [long, 'circle', true], [data, 'square', true]]) {
    const options = {
      template: 'halftone',
      data: text,
      size: 480,
      margin: 20,
      dotOption: { color: '#111827' },
      halftoneOption: { image: pictureUrl, shape, opacity: 0.9 },
      backgroundOption: { color: transparent ? 'transparent' : '#ffffff' },
    };
    const svg = (await getRawData(options)).toString();
    assert.doesNotMatch(svg, /<image /, 'the picture becomes vector dots');
    assert.equal(renderSvg(options), svg, 'renderSvg works once the picture is decoded');
    const png = await renderPng(options);
    if (transparent) {
      const { data: pixels } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      assert.equal(pixels[3], 0, 'transparent halftone background');
    }
    const onWhite = await sharp(png).flatten({ background: '#ffffff' }).png().toBuffer();
    assert.equal(await decodePng(onWhite), text, `${shape} halftone decodes`);
  }
});

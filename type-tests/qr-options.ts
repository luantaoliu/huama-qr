import HuamaQr, { applyPreset, renderSvg, type HuamaQrOption } from '../src/index.js';

const data = 'https://example.com';
const image = 'data:image/png;base64,AAAA';

// Each template accepts its own options.
const options: HuamaQrOption[] = [
  { data, badge: true, dotOption: { type: 'classic' } },
  { template: 'sunflower', data, badgeOption: { size: 0.1 }, preset: 'gold' },
  { template: 'square', data, qrOption: { errorCorrectionLevel: 'Q' }, dotOption: { type: 'rounded', roundSize: true } },
  { template: 'square', data, preset: 'matcha', cornerFrameOption: { type: 'extra-rounded' } },
  { template: 'halftone', data, halftoneOption: { image, shape: 'circle', opacity: 0.8 }, preset: 'ocean' },
];
applyPreset(options[1]);

const qr = new HuamaQr({ template: 'sunflower', data, badge: true, backgroundOption: { round: 0.2 } });
qr.update({ data: 'https://example.com/a', dotOption: { color: '#123456' }, cornerFrameOption: null });
qr.update({ template: 'sunflower', badgeOption: { size: 0.1 } });
qr.update({ template: 'square', dotOption: { type: 'dots' } });
qr.update({ template: 'halftone', halftoneOption: { image, brightness: 1.1 } });
qr.setOption({ template: 'square', data });
qr.destroy();

// @ts-expect-error Dot options do not accept background roundness.
renderSvg({ template: 'square', data, dotOption: { round: 0.2 } });
// @ts-expect-error Square codes have no sunflower dot styles.
renderSvg({ template: 'square', data, dotOption: { type: 'classic' } });
// @ts-expect-error Sunflower codes have no square dot styles.
renderSvg({ data, dotOption: { type: 'rounded' } });
// @ts-expect-error Halftone codes have no dot styles.
renderSvg({ template: 'halftone', data, halftoneOption: { image }, dotOption: { type: 'dots' } });
// @ts-expect-error Halftone codes need a picture.
renderSvg({ template: 'halftone', data });
// @ts-expect-error Finders only take finder styles.
renderSvg({ template: 'square', data, cornerFrameOption: { type: 'dashes' } });
// @ts-expect-error Square codes do not accept a badge.
new HuamaQr({ template: 'square', data, badge: true });
// @ts-expect-error Square codes do not accept halftoneOption.
renderSvg({ template: 'square', data, halftoneOption: { image } });
// @ts-expect-error Sunflower codes do not accept halftoneOption.
renderSvg({ data, halftoneOption: { image } });
// @ts-expect-error Sunflower codes do not use the standard QR encoder.
renderSvg({ data, qrOption: { typeNumber: 4 } });
// @ts-expect-error Halftone codes do not accept a badge.
renderSvg({ template: 'halftone', data, halftoneOption: { image }, badge: true });
// @ts-expect-error Presets belong to one template.
renderSvg({ template: 'square', data, preset: 'gold' });
// @ts-expect-error JPEG export was removed.
qr.getRawData('jpeg');
// @ts-expect-error Badge updates must select the sunflower template.
qr.update({ badge: true });
// @ts-expect-error Badge updates must select the sunflower template, even with other fields.
qr.update({ data, badge: true });
// @ts-expect-error Halftone updates must select the halftone template.
qr.update({ halftoneOption: { opacity: 0.8 } });
// @ts-expect-error Square updates do not accept a badge.
qr.update({ template: 'square', badge: false });

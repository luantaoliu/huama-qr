import RadialQrCode, { renderSvg } from '../src/index.js';

const data = 'https://example.com';
const qr = new RadialQrCode({ template: 'sunflower', data, badge: true });
qr.update({ template: 'sunflower', badgeOptions: { size: 0.1 } });
qr.update({ template: 'square' });

// @ts-expect-error Square codes do not accept a badge.
new RadialQrCode({ template: 'square', data, badge: true });
// @ts-expect-error Square codes do not have badge options.
renderSvg({ template: 'square', data, badgeOptions: { size: 0.1 } });
// @ts-expect-error Badge updates must explicitly select the sunflower template.
qr.update({ badge: true });
// @ts-expect-error Square updates do not accept a badge.
qr.update({ template: 'square', badge: false });

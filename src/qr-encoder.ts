import QRCode from 'qrcode';
import type { QRCodeSegment } from 'qrcode';
import toShiftJis from 'qrcode/helper/to-sjis.js';

import type { QrEncodingOption } from './types.js';

const MODES = {
  Numeric: 'numeric',
  Alphanumeric: 'alphanumeric',
  Byte: 'byte',
  Kanji: 'kanji',
} as const;

export function encodeSquare(
  data: string,
  option: QrEncodingOption,
  defaultTolerance: NonNullable<QrEncodingOption['tolerance']>,
) {
  if (typeof data !== 'string' || !data.trim()) {
    throw new TypeError('QR data must be non-empty text.');
  }

  const { density = 0, mode, tolerance = defaultTolerance } = option;
  if (!Number.isInteger(density) || density < 0 || density > 40) {
    throw new RangeError('qrOption.density must be an integer from 0 to 40.');
  }
  if (!['L', 'M', 'Q', 'H'].includes(tolerance)) {
    throw new TypeError('Unknown QR tolerance level.');
  }
  if (mode !== undefined && !Object.hasOwn(MODES, mode)) {
    throw new TypeError('Unknown QR encoding mode.');
  }
  const input = mode ? [{ data, mode: MODES[mode] } as QRCodeSegment] : data;
  const encoded = QRCode.create(input, {
    version: density || undefined,
    errorCorrectionLevel: tolerance,
    toSJISFunc: mode === 'Kanji' ? toShiftJis : undefined,
  });
  if (mode && encoded.segments.some((segment) => segment.mode.id !== mode)) {
    throw new TypeError(`The data cannot be encoded in ${mode} mode.`);
  }
  return encoded.modules;
}

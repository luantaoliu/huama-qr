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
  defaultLevel: NonNullable<QrEncodingOption['errorCorrectionLevel']>,
) {
  if (typeof data !== 'string' || !data.trim()) {
    throw new TypeError('QR data must be non-empty text.');
  }

  const { typeNumber = 0, mode, errorCorrectionLevel = defaultLevel } = option;
  if (!Number.isInteger(typeNumber) || typeNumber < 0 || typeNumber > 40) {
    throw new RangeError('qrOption.typeNumber must be an integer from 0 to 40.');
  }
  if (!['L', 'M', 'Q', 'H'].includes(errorCorrectionLevel)) {
    throw new TypeError('Unknown QR error correction level.');
  }
  if (mode !== undefined && !Object.hasOwn(MODES, mode)) {
    throw new TypeError('Unknown QR encoding mode.');
  }
  const input = mode ? [{ data, mode: MODES[mode] } as QRCodeSegment] : data;
  const encoded = QRCode.create(input, {
    version: typeNumber || undefined,
    errorCorrectionLevel,
    toSJISFunc: mode === 'Kanji' ? toShiftJis : undefined,
  });
  if (mode && encoded.segments.some((segment) => segment.mode.id !== mode)) {
    throw new TypeError(`The data cannot be encoded in ${mode} mode.`);
  }
  return encoded.modules;
}

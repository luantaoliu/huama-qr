const RAYS = 72;
const STEPS = 16;
// Protocol values for a v2 URL payload with mask 1. See the kuima-generator
// format tables and Tencent's “菊花绽放” design notes for the symbol layout.
const FORMATS = [
  { data: 43, parity: 23, header: 37776 }, // M
  { data: 46, parity: 20, header: 49926 }, // L
];
export const FINDER_RAYS = [9, 27, 63] as const;
const ANCHOR_RAYS = new Set([9, 11, 27, 29, 45, 47, 63, 65]);
const URL_ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!#$&\'()*+,/:;=?@-._~';

function multiply(left: number, right: number) {
  let value = 0;
  for (; right; right >>>= 1) {
    if (right & 1) value ^= left;
    left <<= 1;
    if (left & 0x100) left ^= 0x11d;
  }
  return value;
}

function appendParity(data: Uint8Array, count: number) {
  let divisor = [1];
  let root = 1;
  for (let degree = 0; degree < count; degree++) {
    const previous = divisor;
    divisor = [...previous, 0].map((value, index) =>
      value ^ multiply(previous[index - 1] ?? 0, root),
    );
    root = multiply(root, 2);
  }

  const remainder = new Uint8Array(data.length + count);
  remainder.set(data);
  for (let offset = 0; offset < data.length; offset++) {
    const leading = remainder[offset];
    for (let index = 0; index < divisor.length; index++) {
      remainder[offset + index] ^= multiply(leading, divisor[index]);
    }
  }
  remainder.set(data);
  return remainder;
}

function dataColumns(ray: number) {
  if (FINDER_RAYS.some((finder) => Math.abs(ray - finder) <= 1) || ray === 42 || ray === 48) {
    return 0x180;
  }
  if (ray === 43) return 0xb0;
  if (ray >= 44 && ray <= 46) return 0;
  if (ray === 47) return 0x80;
  if (ray === 11 || ray === 29 || ray === 65 || ray % 2 === 0) return 0x7f80;
  return 0x7fb0;
}

function packAlphanumericUrl(url: string) {
  const digits = Array.from(url, (character) => URL_ALPHABET.indexOf(character));
  if (digits.some((digit) => digit < 0)) return;

  // The text mode packs base-82 URL characters into bytes, then into base-45 symbols.
  const convert = (input: number[], radix: number, base: number) => {
    const output: number[] = [];
    let carry = 0;
    for (const value of input) {
      carry = carry * radix + value;
      while (carry >= base) {
        output.push(carry % base);
        carry = Math.floor(carry / base);
      }
    }
    if (carry) output.push(carry);
    return output.reverse();
  };
  const symbols = convert(convert(digits, 82, 256), 256, 45);
  const bits: number[] = [];
  const append = (value: number, width: number) => {
    for (let shift = width - 1; shift >= 0; shift--) bits.push((value >> shift) & 1);
  };
  append(2, 4);
  append(symbols.length, 9);
  for (let index = 0; index < symbols.length; index += 2) {
    const next = symbols[index + 1];
    if (next === undefined) append(symbols[index], 6);
    else append(symbols[index] * 45 + next, 11);
  }
  return bits;
}

function parseHttps(url: string) {
  if (typeof url !== 'string' || !url.startsWith('https://')) return undefined;
  try {
    return new URL(url);
  } catch {
    return undefined;
  }
}

export function encodeRadialUrl(url: string, reserveBadgeSlot = true) {
  const parsed = parseHttps(url);
  if (!parsed?.hostname || parsed.username || parsed.password || /[\s\x00-\x1f\x7f]/.test(url)) {
    throw new TypeError('Sunflower QR data must be an HTTPS URL without credentials or raw whitespace.');
  }
  if (url.length > 60) throw new RangeError('The URL exceeds sunflower QR capacity (60 characters).');

  const payload = new TextEncoder().encode(url);
  // UTF-8 ECI (7, 26), byte mode (4), then the one-byte payload length.
  const byteMode = payload.length + 3 <= FORMATS[1].data;
  const bits = byteMode ? undefined : packAlphanumericUrl(url);
  const bitLength = byteMode ? (payload.length + 3) * 8 : (bits?.length ?? Infinity);
  const format = FORMATS.find(({ data }) => bitLength <= data * 8);
  if (!format) throw new RangeError('The URL exceeds sunflower QR capacity.');

  const data = new Uint8Array(format.data);
  if (bits) {
    bits.forEach((bit, index) => {
      data[index >> 3] |= bit << (7 - index % 8);
    });
  } else {
    data.set([0x71, 0xa4, payload.length]);
    data.set(payload, 3);
  }
  const paddingStart = Math.ceil((bitLength + 4) / 8);
  for (let index = paddingStart; index < data.length; index++) {
    data[index] = (index - paddingStart) % 2 === 0 ? 0xec : 0x11;
  }
  const codewords = appendParity(data, format.parity);

  let bitIndex = 0;
  return Array.from({ length: RAYS }, (_, ray) => {
    const cells = Array<number>(STEPS).fill(0);
    const positions = dataColumns(ray);
    for (let step = 0; step < STEPS - 1; step++) {
      if (!(positions & (1 << step))) continue;
      if (bitIndex < codewords.length * 8) {
        const bit = (codewords[bitIndex >> 3] >> (7 - bitIndex % 8)) & 1;
        const masked = ((ray + step) % 3 === 0) !== (ray < 51);
        cells[step] = bit ^ Number(masked);
      }
      bitIndex++;
    }
    if (ray % 2) {
      cells[3] = 1;
      cells[6] = (format.header >> (17 - ((ray - 1) / 2) % 18)) & 1;
    }
    if (ANCHOR_RAYS.has(ray)) {
      cells[4] = cells[5] = 1;
    }
    // When no corner badge is rendered, fill unused steps in the badge sector (rays 42..48)
    // with deterministic decorative marks without touching any encoded data or anchor bits.
    if (!reserveBadgeSlot && ray >= 42 && ray <= 48) {
      const normalPositions = ray % 2 === 0 ? 0x7f80 : 0x7fb0;
      const unused = normalPositions & ~positions;
      for (let step = 7; step < STEPS - 1; step++) {
        if (!(unused & (1 << step))) continue;
        cells[step] = (((ray * 17 + step * 31) ^ (ray * step)) & 1);
      }
    }
    cells[15] = cells[14];
    return cells;
  });
}

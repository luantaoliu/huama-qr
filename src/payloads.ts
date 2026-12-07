export interface WifiPayloadOption {
  /** Wi-Fi network name (SSID). */
  ssid: string;
  /** Wi-Fi password. Optional when encryption is 'nopass'. */
  password?: string;
  /** Security protocol. Defaults to 'WPA' (covers WPA/WPA2/WPA3). */
  encryption?: 'WPA' | 'WEP' | 'nopass';
  /** Set true if the SSID is hidden. */
  hidden?: boolean;
}

export interface VCardPayloadOption {
  /** Full display name. */
  name: string;
  phone?: string;
  email?: string;
  org?: string;
  title?: string;
  url?: string;
  address?: string;
  note?: string;
}

export interface MailtoPayloadOption {
  to: string;
  subject?: string;
  body?: string;
}

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1');
}

function escapeVCardField(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([;,])/g, '\\$1');
}

/** Build a standard Wi-Fi QR payload (`WIFI:T:...;S:...;P:...;;`). */
export function wifiPayload({
  ssid,
  password = '',
  encryption = password ? 'WPA' : 'nopass',
  hidden = false,
}: WifiPayloadOption): string {
  if (!ssid.trim()) throw new TypeError('Wi-Fi SSID must be non-empty.');
  const parts = [
    `T:${encryption}`,
    `S:${escapeWifiField(ssid)}`,
  ];
  if (encryption !== 'nopass') parts.push(`P:${escapeWifiField(password)}`);
  if (hidden) parts.push('H:true');
  return `WIFI:${parts.join(';')};;`;
}

/** Build a vCard 3.0 contact QR payload. */
export function vcardPayload(option: VCardPayloadOption): string {
  if (!option.name.trim()) throw new TypeError('vCard name must be non-empty.');
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${escapeVCardField(option.name.trim())}`,
    `N:${escapeVCardField(option.name.trim())};;;;`,
  ];
  if (option.org) lines.push(`ORG:${escapeVCardField(option.org)}`);
  if (option.title) lines.push(`TITLE:${escapeVCardField(option.title)}`);
  if (option.phone) lines.push(`TEL;TYPE=CELL:${option.phone.trim()}`);
  if (option.email) lines.push(`EMAIL:${option.email.trim()}`);
  if (option.url) lines.push(`URL:${option.url.trim()}`);
  if (option.address) lines.push(`ADR:;;${escapeVCardField(option.address)};;;;`);
  if (option.note) lines.push(`NOTE:${escapeVCardField(option.note)}`);
  lines.push('END:VCARD');
  return lines.join('\n');
}

/** Build a phone call QR payload (`tel:...`). */
export function telPayload(phone: string): string {
  const cleaned = phone.trim();
  if (!cleaned) throw new TypeError('Phone number must be non-empty.');
  return `tel:${cleaned}`;
}

/** Build an SMS QR payload (`smsto:...`). */
export function smsPayload(phone: string, message?: string): string {
  const cleaned = phone.trim();
  if (!cleaned) throw new TypeError('Phone number must be non-empty.');
  return message ? `SMSTO:${cleaned}:${message}` : `SMSTO:${cleaned}`;
}

/** Build an email QR payload (`mailto:...`). */
export function mailtoPayload({ to, subject, body }: MailtoPayloadOption): string {
  const recipient = to.trim();
  if (!recipient) throw new TypeError('Email recipient must be non-empty.');
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const query = params.toString();
  return query ? `mailto:${recipient}?${query}` : `mailto:${recipient}`;
}

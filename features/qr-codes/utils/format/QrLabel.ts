import type { BuildSuggestedCodeLabelParams } from '@/features/qr-codes/types/QrLabel';
import { normalizeWhitespace } from '@/shared/utils/Text';

const MAX_LABEL_LENGTH = 56;
const PRIORITY_KEYS = [
  'name',
  'title',
  'label',
  'merchant',
  'store',
  'company',
  'brand',
  'event',
  'org',
  'organization',
];

function clip(value: string, maxLength = MAX_LABEL_LENGTH): string {
  const safeValue = String(value ?? '');
  if (safeValue.length <= maxLength) {
    return safeValue;
  }

  const clipped = safeValue
    .slice(0, maxLength)
    .trim()
    .replace(/[.,;:!?-]+$/, '')
    .trim();
  return clipped.length > 0 ? `${clipped}...` : safeValue.slice(0, maxLength);
}

function sanitizeCandidate(value: string): string {
  const normalized = normalizeWhitespace(value)
    .replace(/^["'([{<]+/, '')
    .replace(/["')}\]>]+$/, '')
    .trim();
  return normalized;
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseAsUrl(raw: string): URL | null {
  if (typeof URL === 'undefined') {
    return null;
  }

  try {
    const parsed = new URL(raw);
    return parsed.hostname ? parsed : null;
  } catch {
    if (/^[a-z0-9.-]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(raw)) {
      try {
        return new URL(`https://${raw}`);
      } catch {
        return null;
      }
    }
    return null;
  }
}

function getHostLabel(url: URL): string {
  for (const key of [...PRIORITY_KEYS, 'pn']) {
    const queryValue = sanitizeCandidate(safeDecode(url.searchParams.get(key) || ''));
    if (queryValue.length >= 2) {
      return queryValue;
    }
  }

  const host = url.hostname.replace(/^www\./i, '');
  const firstPathPart = sanitizeCandidate(
    safeDecode(url.pathname.split('/').filter(Boolean)[0] || ''),
  );
  if (firstPathPart.length >= 3 && firstPathPart.length <= 18 && /[a-z]/i.test(firstPathPart)) {
    return `${host}/${firstPathPart}`;
  }
  return host;
}

function extractFromWifi(raw: string): string {
  if (!/^WIFI:/i.test(raw)) {
    return '';
  }

  const ssidMatch = raw.match(/(?:^|;)S:((?:\\.|[^;])*)/i);
  if (!ssidMatch?.[1]) {
    return '';
  }

  return sanitizeCandidate(ssidMatch[1].replace(/\\([;,:\\])/g, '$1').replace(/\\n/gi, ' '));
}

function extractFromVCard(raw: string): string {
  if (!/(BEGIN:VCARD|MECARD:)/i.test(raw)) {
    return '';
  }

  const patterns = [/(?:^|\n)FN:([^\n]+)/i, /(?:^|;)N:([^;]+)/i, /(?:^|\n)ORG:([^\n]+)/i];

  for (const pattern of patterns) {
    const match = raw.match(pattern);
    const candidate = sanitizeCandidate(match?.[1] || '');
    if (candidate.length >= 2) {
      return candidate;
    }
  }

  return '';
}

function findPreferredString(value: unknown, depth = 0): string {
  if (depth > 3 || value == null) {
    return '';
  }

  if (typeof value === 'string') {
    return sanitizeCandidate(value);
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const candidate = findPreferredString(item, depth + 1);
      if (candidate.length >= 2) {
        return candidate;
      }
    }
    return '';
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const keyLookup: Record<string, string> = {};
    for (const key of Object.keys(record)) {
      keyLookup[key.toLowerCase()] = key;
    }

    for (const key of PRIORITY_KEYS) {
      const matchedKey = keyLookup[key];
      if (!matchedKey) {
        continue;
      }
      const candidate = findPreferredString(record[matchedKey], depth + 1);
      if (candidate.length >= 2) {
        return candidate;
      }
    }

    for (const entryValue of Object.values(record)) {
      const candidate = findPreferredString(entryValue, depth + 1);
      if (candidate.length >= 2) {
        return candidate;
      }
    }
  }

  return '';
}

function extractFromJson(raw: string): string {
  if (!/^\s*[[{]/.test(raw)) {
    return '';
  }

  try {
    const parsed = JSON.parse(raw) as unknown;
    return findPreferredString(parsed);
  } catch {
    return '';
  }
}

function extractFromKeyValue(raw: string): string {
  const chunks = raw.split(/[\n;]+/);
  for (const chunk of chunks) {
    const separatorIndex = chunk.indexOf(':');
    if (separatorIndex <= 0) {
      continue;
    }

    const key = chunk.slice(0, separatorIndex).trim().toLowerCase();
    if (!/^[a-z][a-z0-9 _-]{0,30}$/.test(key)) {
      continue;
    }

    const value = sanitizeCandidate(chunk.slice(separatorIndex + 1));
    if (value.length >= 2 && PRIORITY_KEYS.includes(key.replace(/\s+/g, ''))) {
      return value;
    }
  }

  return '';
}

function extractFromText(raw: string): string {
  const candidates = raw
    .split(/[\n|;]+/)
    .map((part) => sanitizeCandidate(part))
    .filter((part) => part.length >= 2)
    .sort((a, b) => b.length - a.length);

  for (const candidate of candidates) {
    if (/^(https?:\/\/|www\.)/i.test(candidate)) {
      const url = parseAsUrl(candidate);
      if (url) {
        return getHostLabel(url);
      }
      continue;
    }
    if (/^\d{8,}$/.test(candidate)) {
      continue;
    }
    return candidate;
  }

  return '';
}

function extractFromEmail(raw: string): string {
  const emailMatch = raw.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i);
  if (!emailMatch?.[0]) {
    return '';
  }

  const localPart = emailMatch[0].split('@')[0] || '';
  return sanitizeCandidate(localPart);
}

function extractFromNumericCode(raw: string, fallback: string): string {
  const digitsOnly = raw.replace(/\D/g, '');
  if (digitsOnly.length < 8) return '';
  return `${fallback} ${digitsOnly.slice(-4)}`;
}

type LabelExtractor = (raw: string, fallback: string) => string;

const LABEL_EXTRACTORS: LabelExtractor[] = [
  (raw) => extractFromWifi(raw),
  (raw) => extractFromVCard(raw),
  (raw) => {
    const url = parseAsUrl(raw);
    return url ? sanitizeCandidate(getHostLabel(url)) : '';
  },
  (raw) => extractFromJson(raw),
  (raw) => extractFromKeyValue(raw),
  (raw) => extractFromEmail(raw),
  (raw) => extractFromText(raw),
  extractFromNumericCode,
];

export function buildSuggestedCodeLabel({
  rawData,
  categoryLabel,
}: BuildSuggestedCodeLabelParams): string {
  const fallback = sanitizeCandidate(categoryLabel);
  const raw = normalizeWhitespace(safeDecode(rawData));
  if (!raw) return clip(fallback);

  for (const extract of LABEL_EXTRACTORS) {
    const label = extract(raw, fallback);
    if (label) return clip(label);
  }

  return clip(fallback);
}

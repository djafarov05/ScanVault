const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type CodeFormat =
  | 'qr'
  | 'aztec'
  | 'datamatrix'
  | 'pdf417'
  | 'ean13'
  | 'ean8'
  | 'code128'
  | 'code39'
  | 'code93'
  | 'codabar'
  | 'upc_a'
  | 'upc_e'
  | 'itf14';

const CODE_FORMAT_SET = new Set<string>([
  'qr',
  'aztec',
  'datamatrix',
  'pdf417',
  'ean13',
  'ean8',
  'code128',
  'code39',
  'code93',
  'codabar',
  'upc_a',
  'upc_e',
  'itf14',
]);

const QR_FORMAT_SET = new Set<CodeFormat>(['qr', 'aztec', 'datamatrix', 'pdf417']);

const CODE_FORMAT_ALIASES: Record<string, CodeFormat> = {
  azteccode: 'aztec',
  aztec_code: 'aztec',
  org_iso_aztec: 'aztec',
  org_iso_azteccode: 'aztec',
  datamatrix: 'datamatrix',
  data_matrix: 'datamatrix',
  data_matrix_code: 'datamatrix',
  datamatrixcode: 'datamatrix',
  org_iso_datamatrix: 'datamatrix',
  org_iso_data_matrix: 'datamatrix',
  org_iso_datamatrixcode: 'datamatrix',
  org_iso_data_matrix_code: 'datamatrix',
  pdf_417: 'pdf417',
  pdf417: 'pdf417',
  org_iso_pdf417: 'pdf417',
  qrcode: 'qr',
  qr_code: 'qr',
  org_iso_qr: 'qr',
  org_iso_qrcode: 'qr',
  org_iso_qr_code: 'qr',
  ean_13: 'ean13',
  ean13: 'ean13',
  ean_8: 'ean8',
  ean8: 'ean8',
  upca: 'upc_a',
  upc_a: 'upc_a',
  upce: 'upc_e',
  upc_e: 'upc_e',
  itf: 'itf14',
  interleaved2of5: 'itf14',
  interleaved_2_of_5: 'itf14',
  itf14: 'itf14',
  code_128: 'code128',
  code128: 'code128',
  code_39: 'code39',
  code39: 'code39',
  code39mod43: 'code39',
  code_39_mod_43: 'code39',
  org_iso_code39: 'code39',
  org_iso_code_39: 'code39',
  org_iso_code39mod43: 'code39',
  org_iso_code_39_mod_43: 'code39',
  code_93: 'code93',
  code93: 'code93',
  org_iso_codabar: 'codabar',
};

const IATA_BOARDING_PASS_PATTERN = /^M[1-9][A-Z0-9 <>\-/\\.]{20,}$/;
const AAMVA_LICENSE_PATTERN = /^@\s*ANSI|(?:^|\s)ANSI \d{6}/i;

export type SavedCodeInput = {
  id?: string;
  data: string;
  label?: string;
  category?: string;
  type?: 'qr' | 'barcode';
  codeFormat?: CodeFormat | null;
  code_format?: CodeFormat | null;
  format?: CodeFormat | null;
  dateScanned?: string;
  createdByAi?: boolean;
};

export function isUuid(value?: string): boolean {
  return typeof value === 'string' && UUID_PATTERN.test(value);
}

export function normalizeDateTime(value?: string): string {
  if (!value) return new Date().toISOString();

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString();
  }

  return parsed.toISOString();
}

function normalizeScannedCodeFormat(rawType: string | null | undefined): CodeFormat | null {
  const normalized = String(rawType || '')
    .trim()
    .toLowerCase();

  if (CODE_FORMAT_SET.has(normalized)) {
    return normalized as CodeFormat;
  }

  return CODE_FORMAT_ALIASES[normalized.replace(/[\s.-]+/g, '_')] || null;
}

function inferSavedCodeType(format: CodeFormat | null | undefined): 'qr' | 'barcode' {
  return format && QR_FORMAT_SET.has(format) ? 'qr' : 'barcode';
}

function inferLegacyCodeFormatFromData(data: string | null | undefined): CodeFormat | null {
  const normalizedData = String(data || '')
    .replace(/\s+/g, ' ')
    .trim();

  if (normalizedData.length === 0) {
    return null;
  }

  if (IATA_BOARDING_PASS_PATTERN.test(normalizedData) && normalizedData.includes('/')) {
    return 'aztec';
  }

  if (AAMVA_LICENSE_PATTERN.test(normalizedData)) {
    return 'pdf417';
  }

  return null;
}

function getSavedCodeFormatInput(savedCode: SavedCodeInput): string | null | undefined {
  return savedCode.codeFormat ?? savedCode.code_format ?? savedCode.format;
}

function resolveSavedCodeFormat(savedCode: SavedCodeInput): CodeFormat | null {
  const normalizedFormat = normalizeScannedCodeFormat(getSavedCodeFormatInput(savedCode));
  if (normalizedFormat) {
    return normalizedFormat;
  }

  const legacyFormat = inferLegacyCodeFormatFromData(savedCode.data);
  if (legacyFormat) {
    return legacyFormat;
  }

  if (
    String(savedCode.type || '')
      .trim()
      .toLowerCase() === 'qr'
  ) {
    return 'qr';
  }

  return null;
}

export function normalizeLabel(value?: string): string {
  return (value || '').trim().slice(0, 100);
}

const COMPACT_CATEGORY: Record<string, string> = {
  receipt: 'receipts',
  receipts: 'receipts',
  loyaltycard: 'loyaltyCards',
  loyaltycards: 'loyaltyCards',
  ticket: 'tickets',
  tickets: 'tickets',
};

export function normalizeCategory(value?: string): string {
  const normalized = (value || '')
    .trim()
    .replace(/^codeCategories\./i, '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase();
  const compact = normalized.replace(/[\s_-]+/g, '');
  return COMPACT_CATEGORY[compact] ?? 'other';
}

export function buildMetadata(savedCode: SavedCodeInput, normalizedDateTime: string) {
  const format = resolveSavedCodeFormat(savedCode);
  return {
    client_date_scanned_iso: normalizedDateTime,
    client_category: normalizeCategory(savedCode.category),
    code_format: format,
  };
}

export function buildInsertPayload(savedCode: SavedCodeInput, userId: string) {
  const normalizedDateTime = normalizeDateTime(savedCode.dateScanned);
  const normalizedLabel = normalizeLabel(savedCode.label);
  const normalizedFormat = resolveSavedCodeFormat(savedCode);
  const normalizedType = inferSavedCodeType(normalizedFormat);

  const payload: Record<string, unknown> = {
    user_id: userId,
    data: (savedCode.data || '').trim(),
    label: normalizedLabel.length > 0 ? normalizedLabel : null,
    category: normalizeCategory(savedCode.category),
    type: normalizedType,
    code_format: normalizedFormat,
    date_scanned: normalizedDateTime,
    created_by_ai: savedCode.createdByAi === true,
    metadata: buildMetadata(savedCode, normalizedDateTime),
  };

  if (isUuid(savedCode.id)) {
    payload.id = savedCode.id;
  }

  return payload;
}

export function buildUpdatePayload(savedCode: SavedCodeInput) {
  const normalizedDateTime = normalizeDateTime(savedCode.dateScanned);
  const normalizedLabel = normalizeLabel(savedCode.label);
  const normalizedFormat = resolveSavedCodeFormat(savedCode);
  const normalizedType = inferSavedCodeType(normalizedFormat);

  return {
    data: (savedCode.data || '').trim(),
    label: normalizedLabel.length > 0 ? normalizedLabel : null,
    category: normalizeCategory(savedCode.category),
    type: normalizedType,
    code_format: normalizedFormat,
    date_scanned: normalizedDateTime,
    metadata: buildMetadata(savedCode, normalizedDateTime),
  };
}

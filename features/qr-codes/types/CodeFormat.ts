export type CodeFormat =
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

export const SCANNABLE_CODE_TYPES: CodeFormat[] = [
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
];

export const QR_FORMATS: CodeFormat[] = ['qr', 'aztec', 'datamatrix', 'pdf417'];

export const BARCODE_FORMATS: CodeFormat[] = [
  'ean13',
  'ean8',
  'code128',
  'code39',
  'code93',
  'codabar',
  'upc_a',
  'upc_e',
  'itf14',
];

const CODE_FORMAT_SET = new Set<string>(SCANNABLE_CODE_TYPES);
const QR_FORMAT_SET = new Set<CodeFormat>(QR_FORMATS);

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
  itf_14: 'itf14',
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

export function normalizeScannedCodeFormat(rawType: unknown): CodeFormat | null {
  const normalized = String(rawType || '')
    .trim()
    .toLowerCase();

  if (CODE_FORMAT_SET.has(normalized)) {
    return normalized as CodeFormat;
  }

  return CODE_FORMAT_ALIASES[normalized.replace(/[\s.-]+/g, '_')] || null;
}

export const normalizeScannedFormat = normalizeScannedCodeFormat;

export function inferSavedCodeType(format: CodeFormat | null | undefined): 'qr' | 'barcode' {
  return format && QR_FORMAT_SET.has(format) ? 'qr' : 'barcode';
}

export function inferLegacyCodeFormatFromData(data: string | null | undefined): CodeFormat | null {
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

export function getSavedCodeFormatInput(input: {
  codeFormat?: string | null;
  code_format?: string | null;
  format?: string | null;
}): string | null | undefined {
  return input.codeFormat ?? input.code_format ?? input.format;
}

export function resolveSavedCodeFormat(input: {
  codeFormat?: string | null;
  code_format?: string | null;
  format?: string | null;
  type?: string | null;
  data?: string | null;
}): CodeFormat | null {
  const normalizedFormat = normalizeScannedCodeFormat(getSavedCodeFormatInput(input));
  if (normalizedFormat) {
    return normalizedFormat;
  }

  const legacyFormat = inferLegacyCodeFormatFromData(input.data);
  if (legacyFormat) {
    return legacyFormat;
  }

  if (
    String(input.type || '')
      .trim()
      .toLowerCase() === 'qr'
  ) {
    return 'qr';
  }

  return null;
}

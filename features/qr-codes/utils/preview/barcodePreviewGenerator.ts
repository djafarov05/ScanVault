import type { CodeFormat } from '@/features/qr-codes/types/CodeFormat';
import { normalizeScannedCodeFormat } from '@/features/qr-codes/types/CodeFormat';
import { normalizeCodabarDataForPreview } from '@/features/qr-codes/utils/format/Codabar';

export type CodePreviewInput = {
  data: unknown;
  type: 'qr' | 'barcode' | string | null | undefined;
  codeFormat?: string | null | undefined;
  code_format?: string | null | undefined;
  format?: string | null | undefined;
};

export type CodePreviewGenerationResult = {
  svg: string | null;
  finalFormat: CodeFormat | null;
  requestedFormat: CodeFormat | null;
  fallbackUsed: boolean;
  fallbackReason: string | null;
  errorMessage: string | null;
  normalizedData: string;
  bcid: string | null;
};

const BWIP_BCID_BY_FORMAT: Record<CodeFormat, string> = {
  qr: 'qrcode',
  aztec: 'azteccode',
  datamatrix: 'datamatrix',
  pdf417: 'pdf417',
  ean13: 'ean13',
  ean8: 'ean8',
  code128: 'code128',
  code39: 'code39',
  code93: 'code93',
  codabar: 'rationalizedCodabar',
  upc_a: 'upca',
  upc_e: 'upce',
  itf14: 'itf14',
};

const TWO_D_BWIP_FORMATS = new Set<CodeFormat>(['qr', 'aztec', 'datamatrix', 'pdf417']);

const NUMERIC_12_OR_13 = /^\d{12,13}$/;
const NUMERIC_7_OR_8 = /^\d{7,8}$/;
const NUMERIC_11_OR_12 = /^\d{11,12}$/;
const NUMERIC_6_TO_8 = /^\d{6,8}$/;
const NUMERIC_13_OR_14 = /^\d{13,14}$/;
const CODE39_CHARS = /^[0-9A-Z \-.$/+%*]+$/;
const CODABAR_CHARS = /^[A-D][0-9\-$:/.+]*[A-D]$/;
const BWIP_GENERATION_FAILED = 'bwip_generation_failed';

const stringifyData = (value: unknown): string => String(value ?? '');

const normalizePreviewDataForFormat = (format: CodeFormat | null, value: string): string =>
  format === 'codabar' ? normalizeCodabarDataForPreview(value) : value;

type CompatibilityCheck = { pattern: RegExp; reason: string };

const FORMAT_COMPATIBILITY_CHECKS: Partial<Record<CodeFormat, CompatibilityCheck>> = {
  ean13: { pattern: NUMERIC_12_OR_13, reason: 'ean13_requires_12_or_13_digits' },
  ean8: { pattern: NUMERIC_7_OR_8, reason: 'ean8_requires_7_or_8_digits' },
  upc_a: { pattern: NUMERIC_11_OR_12, reason: 'upc_a_requires_11_or_12_digits' },
  upc_e: { pattern: NUMERIC_6_TO_8, reason: 'upc_e_requires_6_to_8_digits' },
  itf14: { pattern: NUMERIC_13_OR_14, reason: 'itf14_requires_13_or_14_digits' },
  code39: { pattern: CODE39_CHARS, reason: 'code39_invalid_character_set' },
  codabar: { pattern: CODABAR_CHARS, reason: 'codabar_invalid_character_set' },
};

const validateFormatCompatibility = (
  format: CodeFormat,
  value: string,
): { valid: boolean; reason?: string } => {
  if (value.length === 0) return { valid: false, reason: 'empty_data' };
  const check = FORMAT_COMPATIBILITY_CHECKS[format];
  if (!check) return { valid: true };
  return check.pattern.test(value) ? { valid: true } : { valid: false, reason: check.reason };
};

type BwipModuleLike = {
  toSVG: (options: {
    bcid: string;
    text: string;
    scale?: number;
    includetext?: boolean;
    backgroundcolor?: string;
    height?: number;
  }) => string;
};

let bwipModulePromise: Promise<BwipModuleLike | null> | null = null;

const loadBwipModule = async (): Promise<BwipModuleLike | null> => {
  if (!bwipModulePromise) {
    bwipModulePromise = import('bwip-js/generic')
      .then((module) => {
        const candidate = (module as { default?: BwipModuleLike }).default || (module as unknown);
        if (
          candidate &&
          typeof candidate === 'object' &&
          typeof (candidate as BwipModuleLike).toSVG === 'function'
        ) {
          return candidate as BwipModuleLike;
        }
        return null;
      })
      .catch(() => {
        return null;
      });
  }

  return bwipModulePromise;
};

const resolvePreviewFormat = (input: CodePreviewInput): CodeFormat | null => {
  const normalizedFormat = normalizeScannedCodeFormat(
    input.codeFormat ?? input.code_format ?? input.format,
  );
  if (normalizedFormat) {
    return normalizedFormat;
  }

  return String(input.type || '')
    .trim()
    .toLowerCase() === 'qr'
    ? 'qr'
    : null;
};

const buildSvg = (bwip: BwipModuleLike, format: CodeFormat, value: string): string => {
  const bcid = BWIP_BCID_BY_FORMAT[format];
  const options: {
    bcid: string;
    text: string;
    scale: number;
    includetext: boolean;
    backgroundcolor: string;
    height?: number;
  } = {
    bcid,
    text: value,
    scale: 2,
    includetext: false,
    backgroundcolor: 'FFFFFF',
  };

  if (!TWO_D_BWIP_FORMATS.has(format)) {
    options.height = 16;
  }

  return bwip.toSVG(options);
};

const buildFailureResult = (input: {
  format: CodeFormat | null;
  normalizedData: string;
  reason: string;
}): CodePreviewGenerationResult => ({
  svg: null,
  finalFormat: input.format,
  requestedFormat: input.format,
  fallbackUsed: true,
  fallbackReason: input.reason,
  errorMessage: input.reason,
  normalizedData: input.normalizedData,
  bcid: input.format ? BWIP_BCID_BY_FORMAT[input.format] : null,
});

export const generateCodePreviewSvg = async (
  input: CodePreviewInput,
): Promise<CodePreviewGenerationResult> => {
  const requestedFormat = resolvePreviewFormat(input);
  const normalizedData = normalizePreviewDataForFormat(requestedFormat, stringifyData(input.data));

  if (normalizedData.length === 0) {
    return buildFailureResult({
      format: requestedFormat,
      normalizedData,
      reason: 'empty_data',
    });
  }

  if (!requestedFormat) {
    return buildFailureResult({
      format: null,
      normalizedData,
      reason: 'missing_or_unknown_format',
    });
  }

  const compatibility = validateFormatCompatibility(requestedFormat, normalizedData);
  if (!compatibility.valid) {
    return buildFailureResult({
      format: requestedFormat,
      normalizedData,
      reason: compatibility.reason || 'incompatible_data_for_format',
    });
  }

  const bwipModule = await loadBwipModule();
  if (!bwipModule) {
    return buildFailureResult({
      format: requestedFormat,
      normalizedData,
      reason: BWIP_GENERATION_FAILED,
    });
  }

  try {
    const svg = buildSvg(bwipModule, requestedFormat, normalizedData);
    if (!svg || svg.trim().length === 0) {
      return buildFailureResult({
        format: requestedFormat,
        normalizedData,
        reason: 'empty_svg',
      });
    }

    return {
      svg,
      finalFormat: requestedFormat,
      requestedFormat,
      fallbackUsed: false,
      fallbackReason: null,
      errorMessage: null,
      normalizedData,
      bcid: BWIP_BCID_BY_FORMAT[requestedFormat],
    };
  } catch {
    return buildFailureResult({
      format: requestedFormat,
      normalizedData,
      reason: BWIP_GENERATION_FAILED,
    });
  }
};

export const validateCodePreviewSamples = async (): Promise<
  Array<{
    sample: { data: string; codeFormat: CodeFormat | null; type: 'qr' | 'barcode' };
    ok: boolean;
    finalFormat: CodeFormat | null;
    fallbackUsed: boolean;
    errorMessage: string | null;
  }>
> => {
  const samples: Array<{ data: string; codeFormat: CodeFormat | null; type: 'qr' | 'barcode' }> = [
    { data: 'https://example.com', codeFormat: 'qr', type: 'qr' },
    { data: 'ABC-abc-1234', codeFormat: 'code128', type: 'barcode' },
    { data: '5901234123457', codeFormat: 'ean13', type: 'barcode' },
    { data: 'ABC-abc-1234', codeFormat: 'ean13', type: 'barcode' },
    { data: '12345670', codeFormat: 'ean8', type: 'barcode' },
    { data: '036000291452', codeFormat: 'upc_a', type: 'barcode' },
    { data: 'BOARDING PASS TEST', codeFormat: 'pdf417', type: 'qr' },
    { data: 'TICKET TEST', codeFormat: 'aztec', type: 'qr' },
    { data: 'DM TEST', codeFormat: 'datamatrix', type: 'qr' },
    { data: 'UNKNOWN', codeFormat: null, type: 'barcode' },
  ];

  const resolved = await Promise.all(
    samples.map(async (sample) => {
      const result = await generateCodePreviewSvg(sample);
      return {
        sample,
        ok: Boolean(result.svg) || sample.codeFormat === null,
        finalFormat: result.finalFormat,
        fallbackUsed: result.fallbackUsed,
        errorMessage: result.errorMessage,
      };
    }),
  );

  return resolved;
};

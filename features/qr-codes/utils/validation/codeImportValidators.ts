import type { CodeFormat } from '@/features/qr-codes/types/CodeFormat';

type ValidationResult = {
  valid: boolean;
  data?: string;
  reason?: string;
};

const TERMINAL_GARBAGE_PATTERN =
  /(^|\n|\r)(last login|[a-z0-9._%+-]+@[a-z0-9._-]+.*[%$#>]\s*|.*\bttys\d+\b|.*\bzsh\b|.*\bbash\b)/i;
const CODE39_PATTERN = /^[A-Z0-9 .\-$/+%]+$/;
const CODABAR_PATTERN = /^[A-D]?[0-9\-$:/.+]+[A-D]?$/i;
const PRINTABLE_ASCII_PATTERN = /^[\u0020-\u007E]+$/;

const hasTooManyControlCharacters = (value: string, allowGroupSeparator = false): boolean => {
  let count = 0;
  for (let index = 0; index < value.length; index += 1) {
    const charCode = value.charCodeAt(index);
    const isAllowedGroupSeparator = allowGroupSeparator && charCode === 29;
    const isControlCharacter =
      !isAllowedGroupSeparator &&
      ((charCode >= 0 && charCode <= 8) ||
        charCode === 11 ||
        charCode === 12 ||
        (charCode >= 14 && charCode <= 31) ||
        charCode === 127);
    if (isControlCharacter) {
      count += 1;
    }
  }
  return count > 2 || count / Math.max(1, value.length) > 0.02;
};

const isTerminalGarbage = (value: string): boolean => TERMINAL_GARBAGE_PATTERN.test(value);

const validateBaseString = (
  data: unknown,
  maxLength?: number,
  options?: { allowGroupSeparator?: boolean },
): ValidationResult => {
  if (typeof data !== 'string') {
    return { valid: false, reason: 'not_string' };
  }

  const normalizedData = data.trim();
  if (normalizedData.length === 0) {
    return { valid: false, reason: 'empty' };
  }

  if (typeof maxLength === 'number' && normalizedData.length > maxLength) {
    return { valid: false, reason: 'too_long' };
  }

  if (isTerminalGarbage(normalizedData)) {
    return { valid: false, reason: 'terminal_garbage' };
  }

  if (hasTooManyControlCharacters(normalizedData, options?.allowGroupSeparator === true)) {
    return { valid: false, reason: 'control_heavy' };
  }

  return { valid: true, data: normalizedData };
};

const computeGs1Mod10CheckDigit = (digitsWithoutCheck: string): number => {
  let sum = 0;
  let weight = 3;
  for (let index = digitsWithoutCheck.length - 1; index >= 0; index -= 1) {
    sum += Number(digitsWithoutCheck[index]) * weight;
    weight = weight === 3 ? 1 : 3;
  }
  return (10 - (sum % 10)) % 10;
};

const validateFixedNumericCheckDigit = (
  data: unknown,
  length: number,
  reasonPrefix: string,
): ValidationResult => {
  const base = validateBaseString(data);
  if (!base.valid || typeof base.data !== 'string') return base;

  if (!new RegExp(`^\\d{${length}}$`).test(base.data)) {
    return { valid: false, reason: `${reasonPrefix}_shape` };
  }

  const expected = computeGs1Mod10CheckDigit(base.data.slice(0, -1));
  const actual = Number(base.data.slice(-1));
  if (expected !== actual) {
    return { valid: false, reason: `${reasonPrefix}_checksum` };
  }

  return { valid: true, data: base.data };
};

const validateUpcE = (data: unknown): ValidationResult => {
  const base = validateBaseString(data);
  if (!base.valid || typeof base.data !== 'string') return base;
  return /^\d{6,8}$/.test(base.data)
    ? { valid: true, data: base.data }
    : { valid: false, reason: 'upc_e_shape' };
};

const validateCode128 = (data: unknown): ValidationResult => {
  const base = validateBaseString(data);
  if (!base.valid || typeof base.data !== 'string') return base;
  return base.data.length >= 2
    ? { valid: true, data: base.data }
    : { valid: false, reason: 'code128_too_short' };
};

const validateCode39 = (data: unknown): ValidationResult => {
  const base = validateBaseString(data);
  if (!base.valid || typeof base.data !== 'string') return base;
  const normalized = base.data.toUpperCase();
  return CODE39_PATTERN.test(normalized)
    ? { valid: true, data: normalized }
    : { valid: false, reason: 'code39_charset' };
};

const validateCode93 = (data: unknown): ValidationResult => {
  const base = validateBaseString(data);
  if (!base.valid || typeof base.data !== 'string') return base;
  if (base.data.length < 2) return { valid: false, reason: 'code93_too_short' };
  return PRINTABLE_ASCII_PATTERN.test(base.data)
    ? { valid: true, data: base.data }
    : { valid: false, reason: 'code93_charset' };
};

const validateCodabar = (data: unknown): ValidationResult => {
  const base = validateBaseString(data);
  if (!base.valid || typeof base.data !== 'string') return base;
  if (base.data.length < 3) return { valid: false, reason: 'codabar_too_short' };
  return CODABAR_PATTERN.test(base.data)
    ? { valid: true, data: base.data.toUpperCase() }
    : { valid: false, reason: 'codabar_charset' };
};

const FORMAT_VALIDATORS: Record<CodeFormat, (data: unknown) => ValidationResult> = {
  ean13: (d) => validateFixedNumericCheckDigit(d, 13, 'ean13'),
  ean8: (d) => validateFixedNumericCheckDigit(d, 8, 'ean8'),
  upc_a: (d) => validateFixedNumericCheckDigit(d, 12, 'upc_a'),
  itf14: (d) => validateFixedNumericCheckDigit(d, 14, 'itf14'),
  upc_e: validateUpcE,
  code128: validateCode128,
  code39: validateCode39,
  code93: validateCode93,
  codabar: validateCodabar,
  qr: (d) => validateBaseString(d, 4096),
  aztec: (d) => validateBaseString(d, 4096),
  datamatrix: (d) => validateBaseString(d, 4096, { allowGroupSeparator: true }),
  pdf417: (d) => validateBaseString(d, 8000),
};

export const validateImportedCode = (format: CodeFormat, data: unknown): ValidationResult =>
  FORMAT_VALIDATORS[format](data);

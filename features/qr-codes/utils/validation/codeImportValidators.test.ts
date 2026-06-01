import { normalizeScannedFormat } from '@/features/qr-codes/types/CodeFormat';
import { validateImportedCode } from '@/features/qr-codes/utils/validation/codeImportValidators';

declare const test: (name: string, fn: () => void) => void;

const assertValid = (value: boolean) => {
  if (!value) {
    throw new Error('Expected value to be valid');
  }
};

const assertInvalid = (value: boolean) => {
  if (value) {
    throw new Error('Expected value to be invalid');
  }
};

const assertEqual = <T>(actual: T, expected: T) => {
  if (actual !== expected) {
    throw new Error(`Expected ${String(expected)}, received ${String(actual)}`);
  }
};

test('valid EAN13 passes', () => {
  assertValid(validateImportedCode('ean13', '4006381333931').valid);
});

test('invalid EAN13 checksum fails', () => {
  assertInvalid(validateImportedCode('ean13', '4006381333932').valid);
});

test('valid EAN8 passes', () => {
  assertValid(validateImportedCode('ean8', '96385074').valid);
});

test('invalid EAN8 checksum fails', () => {
  assertInvalid(validateImportedCode('ean8', '96385075').valid);
});

test('valid UPC-A passes', () => {
  assertValid(validateImportedCode('upc_a', '036000291452').valid);
});

test('invalid UPC-A checksum fails', () => {
  assertInvalid(validateImportedCode('upc_a', '036000291453').valid);
});

test('valid ITF14 passes', () => {
  assertValid(validateImportedCode('itf14', '10012345000017').valid);
});

test('invalid ITF14 checksum fails', () => {
  assertInvalid(validateImportedCode('itf14', '10012345000018').valid);
});

test('Code128 ABC-1234-/+ passes', () => {
  assertValid(validateImportedCode('code128', 'ABC-1234-/+').valid);
});

test('Codabar C/D guards pass and are preserved uppercase', () => {
  const result = validateImportedCode('codabar', 'c12345d');
  assertValid(result.valid);
  assertEqual(result.data, 'C12345D');
});

test('Codabar bare payload still passes for A/B preview restoration', () => {
  const result = validateImportedCode('codabar', '12345');
  assertValid(result.valid);
  assertEqual(result.data, '12345');
});

test('terminal garbage fails', () => {
  assertInvalid(validateImportedCode('code128', 'Last login: Tue May 5 on ttys001').valid);
});

test('QR URL passes', () => {
  assertValid(validateImportedCode('qr', 'https://example.com/item?id=123').valid);
});

test('QR Cyrillic text passes', () => {
  assertValid(validateImportedCode('qr', 'Привет мир').valid);
});

test('Aztec payload passes only when format is aztec', () => {
  const payload = 'M1DOE/JOHN          ABC123 JFKLHR';
  assertValid(validateImportedCode('aztec', payload).valid);
  assertEqual(normalizeScannedFormat(payload), null);
});

test('DataMatrix with ASCII 29 passes', () => {
  assertValid(
    validateImportedCode('datamatrix', `0101234567890128${String.fromCharCode(29)}17`).valid,
  );
});

test('PDF417 multiline passes', () => {
  assertValid(validateImportedCode('pdf417', '@\nANSI 636026080102DL00410288').valid);
});

test('null data fails', () => {
  assertInvalid(validateImportedCode('qr', null).valid);
});

test('empty string fails', () => {
  assertInvalid(validateImportedCode('qr', '').valid);
});

test('unknown raw format normalizes to null', () => {
  assertEqual(normalizeScannedFormat('unknown_format'), null);
});

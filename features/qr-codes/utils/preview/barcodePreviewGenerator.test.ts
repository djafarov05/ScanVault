import { generateCodePreviewSvg } from '@/features/qr-codes/utils/preview/barcodePreviewGenerator';

declare const test: (name: string, fn: () => Promise<void>) => void;

const assertEqual = <T>(actual: T, expected: T) => {
  if (actual !== expected) {
    throw new Error(`Expected ${String(expected)}, received ${String(actual)}`);
  }
};

const assertSvgGenerated = (value: string | null) => {
  if (!value || !value.includes('<svg')) {
    throw new Error('Expected SVG preview to be generated');
  }
};

test('Codabar preview preserves C/D guards', async () => {
  const result = await generateCodePreviewSvg({
    data: 'C12345D',
    codeFormat: 'codabar',
    type: 'barcode',
  });

  assertSvgGenerated(result.svg);
  assertEqual(result.normalizedData, 'C12345D');
  assertEqual(result.errorMessage, null);
});

test('Codabar preview uppercases lowercase guards before rendering', async () => {
  const result = await generateCodePreviewSvg({
    data: 'c12345d',
    codeFormat: 'codabar',
    type: 'barcode',
  });

  assertSvgGenerated(result.svg);
  assertEqual(result.normalizedData, 'C12345D');
  assertEqual(result.errorMessage, null);
});

test('Codabar preview keeps existing bare payload A/B restoration', async () => {
  const result = await generateCodePreviewSvg({
    data: '12345',
    codeFormat: 'codabar',
    type: 'barcode',
  });

  assertSvgGenerated(result.svg);
  assertEqual(result.normalizedData, 'A12345B');
  assertEqual(result.errorMessage, null);
});

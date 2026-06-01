import { restoreScannedCodabarGuards } from '@/features/qr-codes/utils/format/Codabar';

declare const test: (name: string, fn: () => void) => void;

const assertEqual = <T>(actual: T, expected: T) => {
  if (actual !== expected) {
    throw new Error(`Expected ${String(expected)}, received ${String(actual)}`);
  }
};

test('Codabar scanner repair preserves existing guarded values', () => {
  assertEqual(restoreScannedCodabarGuards('c5123456789b'), 'C5123456789B');
});

test('Codabar scanner repair keeps bare payload A/B fallback', () => {
  assertEqual(restoreScannedCodabarGuards('5123456789'), 'A5123456789B');
});

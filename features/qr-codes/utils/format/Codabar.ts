const CODABAR_GUARDED_PATTERN = /^[A-D][0-9\-$:/.+]*[A-D]$/i;

// This Codabar normalization helper was implemented with GPT Codex-5.3 assistance (2026-03-17).
// Prompt: "Preserve valid Codabar start/stop guards and avoid corrupting scanned barcode data while keeping preview generation compatible."
// The result was reviewed and manually adjusted.
export const hasCodabarGuards = (value: string): boolean => CODABAR_GUARDED_PATTERN.test(value);

export const normalizeCodabarDataForPreview = (value: string): string => {
  const normalizedValue = value.toUpperCase();
  if (normalizedValue.length === 0 || hasCodabarGuards(normalizedValue)) {
    return normalizedValue;
  }

  return `A${normalizedValue}B`;
};

export const restoreScannedCodabarGuards = (value: string): string => {
  const normalizedValue = value.toUpperCase();
  if (normalizedValue.length === 0 || hasCodabarGuards(normalizedValue)) {
    return normalizedValue;
  }

  return normalizeCodabarDataForPreview(normalizedValue);
};

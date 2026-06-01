const SUPPORTED_LANGUAGE_NAMES: Array<{ prefix: string; name: string }> = [
  { prefix: 'en', name: 'English' },
  { prefix: 'es', name: 'Spanish' },
  { prefix: 'fr', name: 'French' },
  { prefix: 'de', name: 'German' },
  { prefix: 'it', name: 'Italian' },
  { prefix: 'pt', name: 'Portuguese' },
  { prefix: 'ru', name: 'Russian' },
  { prefix: 'zh', name: 'Chinese' },
  { prefix: 'uk', name: 'Ukrainian' },
  { prefix: 'tr', name: 'Turkish' },
  { prefix: 'lt', name: 'Lithuanian' },
  { prefix: 'be', name: 'Belarusian' },
  { prefix: 'az', name: 'Azerbaijani' },
];

export function normalizeLocale(value: unknown): string {
  const locale = String(value ?? '')
    .trim()
    .toLowerCase();

  const language = SUPPORTED_LANGUAGE_NAMES.find((item) => locale.startsWith(item.prefix));
  return language?.name ?? 'English';
}

export function normalizeUserFacingText(value: unknown, maxLength = 100): string {
  return String(value ?? '')
    .trim()
    .slice(0, maxLength);
}

export function buildUserFacingLocalizationInstruction(language: string): string {
  return (
    `Write all user-facing generated text in the app language: ${language}. ` +
    `Preserve proper names, brands, merchants, airlines, places, loyalty program names, document numbers, flight numbers, booking codes, and raw decoded QR/barcode data exactly as they appear. ` +
    `Translate only generic descriptive words such as receipt, boarding pass, ticket, coffee, groceries, transport, and similar common words. ` +
    `Start user-facing labels and descriptions with a capital letter. ` +
    `Never translate decoded QR/barcode payloads, booking references, flight numbers, ticket numbers, receipt numbers, URLs, emails, phone numbers, IBANs, addresses, or IDs. ` +
    `Never transliterate brands or proper names.`
  );
}

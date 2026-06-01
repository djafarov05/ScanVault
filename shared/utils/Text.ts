export function stripControlCharacters(value: string): string {
  return Array.from(value, (character) => {
    const code = character.charCodeAt(0);
    return code <= 31 || code === 127 ? ' ' : character;
  }).join('');
}

export function normalizeWhitespace(value: unknown): string {
  return stripControlCharacters(String(value ?? ''))
    .replace(/\s+/g, ' ')
    .trim();
}

export function clipText(value: unknown, maxLength: number): string {
  return String(value ?? '').slice(0, maxLength);
}

export function sanitizeText(value: unknown, maxLength: number): string {
  return clipText(normalizeWhitespace(value), maxLength);
}

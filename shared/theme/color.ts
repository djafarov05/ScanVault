export const clampAlpha = (value: number): number => Math.min(1, Math.max(0, value));

export const withAlpha = (color: string, alpha: number): string => {
  const resolvedAlpha = clampAlpha(alpha);
  const normalized = color.trim();

  if (normalized.startsWith('rgba(') && normalized.endsWith(')')) {
    const channels = normalized
      .slice(5, -1)
      .split(',')
      .map((chunk) => chunk.trim());
    if (channels.length >= 3) {
      return `rgba(${channels[0]},${channels[1]},${channels[2]},${resolvedAlpha})`;
    }
  }

  if (normalized.startsWith('rgb(') && normalized.endsWith(')')) {
    const channels = normalized
      .slice(4, -1)
      .split(',')
      .map((chunk) => chunk.trim());
    if (channels.length >= 3) {
      return `rgba(${channels[0]},${channels[1]},${channels[2]},${resolvedAlpha})`;
    }
  }

  if (normalized.startsWith('#')) {
    let hex = normalized.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      hex = hex
        .slice(0, 3)
        .split('')
        .map((char) => char + char)
        .join('');
    } else if (hex.length === 8) {
      hex = hex.slice(0, 6);
    }

    if (hex.length === 6) {
      const red = Number.parseInt(hex.slice(0, 2), 16);
      const green = Number.parseInt(hex.slice(2, 4), 16);
      const blue = Number.parseInt(hex.slice(4, 6), 16);
      if (!Number.isNaN(red) && !Number.isNaN(green) && !Number.isNaN(blue)) {
        return `rgba(${red},${green},${blue},${resolvedAlpha})`;
      }
    }
  }

  return normalized;
};

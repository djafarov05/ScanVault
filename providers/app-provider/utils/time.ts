export const nowIso = () => new Date().toISOString();

export const pickNewestTimestamp = (...values: Array<string | undefined | null>): string => {
  let latestTimestamp = nowIso();
  let latestNumeric = 0;
  for (const value of values) {
    const normalized = String(value || '').trim();
    if (!normalized) {
      continue;
    }

    const numeric = new Date(normalized).getTime();
    if (Number.isNaN(numeric)) {
      continue;
    }

    if (numeric >= latestNumeric) {
      latestNumeric = numeric;
      latestTimestamp = new Date(numeric).toISOString();
    }
  }

  return latestTimestamp;
};

import type { MoneyInput } from '@/shared/types/FormatTypes';
export type { MoneyInput } from '@/shared/types/FormatTypes';

function toPlainString(input: MoneyInput): string {
  if (typeof input === 'bigint') return input.toString();
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) return '0';
    const s = input.toString();
    if (!/e/i.test(s)) return s;
    return Number(input).toLocaleString('en-US', {
      useGrouping: false,
      maximumFractionDigits: 20,
    });
  }
  return input.trim();
}

export function groupInteger(intStr: string, sep = '\u202F') {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

export function formatAmountPlain(
  input: MoneyInput,
  opts?: { fractionDigits?: number; groupSeparator?: string },
) {
  const { fractionDigits, groupSeparator } = {
    fractionDigits: undefined as number | undefined,
    groupSeparator: '\u202F',
    ...opts,
  };
  const s = toPlainString(input);
  const [intPartRaw, fracRaw = ''] = s.split('.');
  const intPart = intPartRaw.replace(/^(-)?0+(?=\d)/, '$1');
  const intGrouped = groupInteger(intPart, groupSeparator);
  const frac =
    fractionDigits != null
      ? (fracRaw + '0'.repeat(Math.max(0, fractionDigits - fracRaw.length))).slice(
          0,
          fractionDigits,
        )
      : fracRaw;
  return frac ? `${intGrouped}.${frac}` : intGrouped;
}

export function formatNumberPlain(
  input: number,
  opts?: { fractionDigits?: number; groupSeparator?: string },
) {
  const { fractionDigits = 0, groupSeparator = '\u202F' } = opts ?? {};
  const safeInput = Number.isFinite(input) ? input : 0;
  return formatAmountPlain(safeInput.toFixed(fractionDigits), { groupSeparator });
}

export function formatAmountFull(
  input: MoneyInput,
  opts?: { currency?: string; fractionDigits?: number; currencySymbol?: string },
) {
  const { currency, fractionDigits, currencySymbol } = {
    currency: undefined as string | undefined,
    fractionDigits: undefined as number | undefined,
    currencySymbol: undefined as string | undefined,
    ...opts,
  };
  const amount = formatAmountPlain(input, { fractionDigits });
  if (!currency && !currencySymbol) return amount;

  const resolveSymbol = () => {
    if (currencySymbol) return currencySymbol;
    if (!currency) return undefined;
    try {
      const nf = new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        currencyDisplay: 'symbol',
      });
      return nf.formatToParts(0).find((p) => p.type === 'currency')?.value ?? currency;
    } catch {
      return currency;
    }
  };

  const symbol = resolveSymbol();
  if (!symbol) return amount;
  return `${symbol}\u00A0${amount}`;
}

export function formatAmountCompact(
  input: MoneyInput,
  opts?: { currency?: string; currencySymbol?: string },
) {
  const { currency, currencySymbol } = {
    currency: undefined as string | undefined,
    currencySymbol: undefined as string | undefined,
    ...opts,
  };
  const s = toPlainString(input);
  const [intPart] = s.split('.');
  const neg = intPart.startsWith('-');
  const digits = neg ? intPart.slice(1) : intPart;
  const len = digits.length;
  const suffixes = ['', 'K', 'M', 'B', 'T', 'P'];
  const tier = Math.floor((len - 1) / 3);
  if (tier <= 0) return formatAmountFull(input, { currency, currencySymbol });
  const headLen = len - tier * 3;
  const head = digits.slice(0, headLen);
  const tail = digits.slice(headLen, headLen + 2);
  const compact = tail ? `${head}.${tail[0]}` : head;
  const sign = neg ? '-' : '';
  const base = `${sign}${compact}${suffixes[tier]}`;
  if (!currency && !currencySymbol) return base;

  const resolveSymbol = () => {
    if (currencySymbol) return currencySymbol;
    if (!currency) return undefined;
    try {
      const nf = new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        currencyDisplay: 'symbol',
      });
      return nf.formatToParts(0).find((p) => p.type === 'currency')?.value ?? currency;
    } catch {
      return currency;
    }
  };

  const symbol = resolveSymbol();
  if (!symbol) return base;
  return `${symbol}\u00A0${base}`;
}

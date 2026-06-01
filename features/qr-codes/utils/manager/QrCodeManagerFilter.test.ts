import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { buildSavedCodeMutationPayload } from '@/features/qr-codes/services/saved-code-service/SavedCodePayload';
import {
  getPreselectedCategoryForFilter,
  matchesQrCodeFilter,
  matchesQrCodeSearch,
} from '@/features/qr-codes/utils/manager/QrCodeManagerFilter';

declare const test: (name: string, fn: () => void) => void;

const assertEqual = <T>(actual: T, expected: T) => {
  if (actual !== expected) {
    throw new Error(`Expected ${String(expected)}, received ${String(actual)}`);
  }
};

const createSavedCode = (overrides: Partial<SavedCode>): SavedCode => ({
  id: 'code-1',
  data: 'TICKET-123',
  label: 'Concert Entry',
  category: 'tickets',
  type: 'qr',
  codeFormat: 'qr',
  dateScanned: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

const translateCategory = (category: string) => {
  const labels: Record<string, string> = {
    tickets: 'Bilietai',
    receipts: 'Receipts',
    loyaltyCards: 'Loyalty Cards',
    other: 'Other',
    'codeCategories.tickets': 'Bilietai',
    'codeCategories.receipts': 'Receipts',
    'codeCategories.loyaltyCards': 'Loyalty Cards',
    'codeCategories.other': 'Other',
  };

  return labels[category] || category;
};

const matchesInFilterAndSearch = (code: SavedCode, filter: string, search: string) =>
  matchesQrCodeFilter(code, filter) && matchesQrCodeSearch(code, search, translateCategory);

test('tickets filter matches canonical tickets category', () => {
  assertEqual(matchesQrCodeFilter(createSavedCode({ category: 'tickets' }), 'tickets'), true);
});

test('tickets filter matches legacy tickets translation key category', () => {
  assertEqual(
    matchesQrCodeFilter(createSavedCode({ category: 'codeCategories.tickets' }), 'tickets'),
    true,
  );
});

test('tickets filter matches singular ticket category', () => {
  assertEqual(matchesQrCodeFilter(createSavedCode({ category: 'ticket' }), 'tickets'), true);
});

test('tickets filter does not match receipts category', () => {
  assertEqual(matchesQrCodeFilter(createSavedCode({ category: 'receipts' }), 'tickets'), false);
});

test('all filter matches every category', () => {
  assertEqual(matchesQrCodeFilter(createSavedCode({ category: 'receipts' }), 'all'), true);
});

test('search inside tickets category finds item by label', () => {
  const code = createSavedCode({ label: 'Airport Boarding Pass', data: 'ABC-123' });
  assertEqual(matchesInFilterAndSearch(code, 'tickets', 'boarding'), true);
});

test('search inside tickets category finds item by data', () => {
  const code = createSavedCode({ label: 'Event Pass', data: 'GATE-A-SEAT-12' });
  assertEqual(matchesInFilterAndSearch(code, 'tickets', 'seat-12'), true);
});

test('search inside tickets category finds item by translated category label', () => {
  const code = createSavedCode({ label: 'Entry', data: 'ABC-123', category: 'tickets' });
  assertEqual(matchesInFilterAndSearch(code, 'tickets', 'bilietai'), true);
});

test('search in another category does not leak tickets results', () => {
  const code = createSavedCode({ label: 'Airport Boarding Pass', data: 'ABC-123' });
  assertEqual(matchesInFilterAndSearch(code, 'receipts', 'boarding'), false);
});

test('preselected category for tickets is canonical plain value', () => {
  assertEqual(getPreselectedCategoryForFilter('tickets'), 'tickets');
});

test('saved payload category is canonical plain value', () => {
  const payload = buildSavedCodeMutationPayload(
    createSavedCode({ category: 'codeCategories.tickets' }),
    false,
  );

  assertEqual(payload.category, 'tickets');
});

import { corsHeaders, json, requireUser, callDeepSeekJsonObject } from '../_shared/deepseek.ts';
import {
  buildUserFacingLocalizationInstruction,
  normalizeLocale,
  normalizeUserFacingText,
} from '../_shared/locale.ts';

type InputCode = {
  id?: string;
  data: string;
  type?: 'qr' | 'barcode';
};

function normalizeType(value: unknown): 'qr' | 'barcode' {
  return value === 'barcode' ? 'barcode' : 'qr';
}

function normalizeLabel(value: unknown): string {
  return normalizeUserFacingText(value, 100);
}

const allowedCodeCategories = ['receipts', 'loyaltyCards', 'tickets', 'other'] as const;

function normalizeCategory(value: unknown): string {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase();

  if (!normalized) {
    return 'other';
  }

  const compact = normalized.replace(/^codecategories\./, '').replace(/[\s_-]+/g, '');

  if (compact === 'receipt' || compact === 'receipts') {
    return 'receipts';
  }
  if (compact === 'loyaltycard' || compact === 'loyaltycards') {
    return 'loyaltyCards';
  }
  if (compact === 'ticket' || compact === 'tickets') {
    return 'tickets';
  }
  if (compact === 'other') {
    return 'other';
  }

  if (
    /(ticket|boarding|boarding pass|flight|airline|train|bus|transit|travel|event|concert|cinema|movie|reservation|booking|pass|admission|entry)/.test(
      normalized,
    )
  ) {
    return 'tickets';
  }

  if (/(loyalty|member|membership|rewards?|points|club|customer|card)/.test(normalized)) {
    return 'loyaltyCards';
  }

  if (
    /(receipt|invoice|bill|payment|purchase|order|transaction|tax|vat|merchant)/.test(normalized)
  ) {
    return 'receipts';
  }

  return 'other';
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ success: false, error: 'Method Not Allowed' }, 405);

  try {
    await requireUser(req);

    const body = await req.json();
    const items: InputCode[] = Array.isArray(body?.items) ? body.items : [];
    const language = normalizeLocale(body?.locale);

    if (items.length === 0) {
      return json({ success: false, error: 'Items are required' }, 400);
    }

    const result = await callDeepSeekJsonObject([
      {
        role: 'system',
        content:
          `Return valid json only. Output schema: {"items":[{"id":"optional","label":"string","category":"allowed_code_category","type":"qr_or_barcode"}]}. ` +
          `Allowed code categories: ${allowedCodeCategories.join(', ')}. ` +
          `Choose exactly one allowed category for each code. ` +
          `Use tickets for tickets, boarding passes, reservations, event passes, transport passes, and booking/admission codes. ` +
          `Use loyaltyCards for loyalty, membership, rewards, customer, club, and points cards. ` +
          `Use receipts for receipts, invoices, bills, payment confirmations, order, tax, VAT, merchant, and transaction codes. ` +
          `Use other only when none of those fit. ` +
          `Infer the most likely user-facing label, category, and type for each code item from its payload/domain/text. ` +
          `${buildUserFacingLocalizationInstruction(language)} ` +
          `Apply this localization rule to label only. Do not translate category keys, type values, or raw code payload data.`,
      },
      {
        role: 'user',
        content: JSON.stringify(items),
      },
    ]);

    const outputItems = Array.isArray(result?.items) ? result.items : [];

    return json({
      success: true,
      items: outputItems.map((item: any, index: number) => ({
        id: item?.id ?? items[index]?.id ?? null,
        label: normalizeLabel(item?.label),
        category: normalizeCategory(item?.category),
        type: normalizeType(item?.type ?? items[index]?.type),
      })),
    });
  } catch (error) {
    return json(
      { success: false, error: error instanceof Error ? error.message : 'Unexpected error' },
      500,
    );
  }
});

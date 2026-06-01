const OPENAI_OCR_ENDPOINT = 'https://api.openai.com/v1/responses';
const DEFAULT_OPENAI_OCR_MODEL = 'gpt-5.4-mini';

export type OpenAiImageJsonRequest = {
  model: string;
  imageBase64: string;
  mimeType: string;
  systemPrompt: string;
  promptText: string;
  maxTokens?: number;
};

export type OpenAiImageJsonResponse = {
  parsed: Record<string, unknown>;
  raw: Record<string, unknown>;
};

export const getOpenAiOcrApiKey = (): string => {
  const apiKey = Deno.env.get('OPENAI_OCR_API_KEY');
  if (!apiKey) {
    throw new Error('Missing OPENAI_OCR_API_KEY');
  }

  return apiKey;
};

export const resolveOpenAiOcrModel = (): string => {
  const configuredModel = String(Deno.env.get('OPENAI_OCR_MODEL') || '')
    .trim()
    .slice(0, 120);

  return configuredModel || DEFAULT_OPENAI_OCR_MODEL;
};

const extractTextFromContentItems = (value: unknown): string => {
  if (typeof value === 'string') {
    return value.trim();
  }

  if (!Array.isArray(value)) {
    return '';
  }

  const textParts = value
    .map((item) => {
      if (!item || typeof item !== 'object') return '';
      const candidate = item as Record<string, unknown>;
      const itemType = String(candidate.type || '')
        .trim()
        .toLowerCase();

      if (itemType !== 'output_text' && itemType !== 'text') {
        return '';
      }

      return typeof candidate.text === 'string' ? candidate.text : '';
    })
    .filter((part) => part.length > 0);

  return textParts.join('\n').trim();
};

const parseJsonContent = (content: string): Record<string, unknown> => {
  if (!content) {
    throw new Error('openai_response_parse_failed: empty content');
  }

  try {
    return JSON.parse(content) as Record<string, unknown>;
  } catch {
    const fencedMatch = content.match(/```json\s*([\s\S]*?)```/i);
    if (fencedMatch && fencedMatch[1]) {
      try {
        return JSON.parse(fencedMatch[1]) as Record<string, unknown>;
      } catch {}
    }

    throw new Error('openai_response_parse_failed: invalid JSON content');
  }
};

const extractResponseOutputText = (raw: Record<string, unknown>): string => {
  if (typeof raw.output_text === 'string') {
    return raw.output_text.trim();
  }

  const output = raw.output;
  if (!Array.isArray(output)) {
    return '';
  }

  const textParts = output
    .map((item) => {
      if (!item || typeof item !== 'object') return '';
      const content = (item as Record<string, unknown>).content;
      return extractTextFromContentItems(content);
    })
    .filter((part) => part.length > 0);

  return textParts.join('\n').trim();
};

export async function callOpenAiJsonObjectWithImage(
  request: OpenAiImageJsonRequest,
): Promise<OpenAiImageJsonResponse> {
  const apiKey = getOpenAiOcrApiKey();

  const response = await fetch(OPENAI_OCR_ENDPOINT, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: request.model,
      instructions: request.systemPrompt,
      input: [
        {
          role: 'user',
          content: [
            {
              type: 'input_text',
              text: request.promptText,
            },
            {
              type: 'input_image',
              image_url: `data:${request.mimeType};base64,${request.imageBase64}`,
              detail: 'high',
            },
          ],
        },
      ],
      max_output_tokens: request.maxTokens ?? 900,
      text: {
        format: {
          type: 'json_object',
        },
      },
      store: false,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(
      `openai_request_failed: ${response.status} ${response.statusText} ${errorText}`,
    );
  }

  const raw = (await response.json()) as Record<string, unknown>;
  const content = extractResponseOutputText(raw);

  return {
    parsed: parseJsonContent(content),
    raw,
  };
}

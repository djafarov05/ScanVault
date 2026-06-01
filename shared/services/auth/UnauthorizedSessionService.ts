type UnauthorizedSessionContext = {
  source?: string;
  error?: unknown;
};

type UnauthorizedSessionHandler = (context?: UnauthorizedSessionContext) => Promise<void> | void;

export const UNAUTHORIZED_SESSION_MESSAGE =
  'Your session expired. The app switched to offline mode.';

let unauthorizedSessionHandler: UnauthorizedSessionHandler | null = null;
let isHandlingUnauthorizedSession = false;

// This invalid-session handling logic was implemented with GPT Codex-5.3 assistance (2026-05-09).
// Prompt: "Centralize handling of 401/Unauthorized Supabase responses and safely switch the app to offline mode after forced logout."
// The result was reviewed  and manually adjusted.
const collectErrorText = (value: unknown, seen = new WeakSet<object>()): string[] => {
  if (value == null) {
    return [];
  }

  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return [String(value)];
  }

  if (value instanceof Error) {
    return [
      value.name,
      value.message,
      ...collectErrorText((value as Error & { cause?: unknown }).cause, seen),
      ...collectErrorText(value.stack, seen),
    ];
  }

  if (typeof value !== 'object') {
    return [];
  }

  if (seen.has(value)) {
    return [];
  }
  seen.add(value);

  const record = value as Record<string, unknown>;
  return [
    ...collectErrorText(record.status, seen),
    ...collectErrorText(record.statusCode, seen),
    ...collectErrorText(record.code, seen),
    ...collectErrorText(record.name, seen),
    ...collectErrorText(record.message, seen),
    ...collectErrorText(record.error, seen),
    ...collectErrorText(record.details, seen),
    ...collectErrorText(record.hint, seen),
    ...collectErrorText(record.context, seen),
    ...collectErrorText(record.response, seen),
  ];
};

const getErrorStatus = (value: unknown, seen = new WeakSet<object>()): number | null => {
  if (!value || typeof value !== 'object') {
    return null;
  }

  if (seen.has(value)) {
    return null;
  }
  seen.add(value);

  const record = value as Record<string, unknown>;
  const directStatus = record.status ?? record.statusCode;
  if (typeof directStatus === 'number' && Number.isFinite(directStatus)) {
    return directStatus;
  }

  if (typeof directStatus === 'string') {
    const parsedStatus = Number.parseInt(directStatus, 10);
    if (Number.isFinite(parsedStatus)) {
      return parsedStatus;
    }
  }

  return getErrorStatus(record.context, seen) ?? getErrorStatus(record.response, seen);
};

export function isUnauthorizedError(error: unknown): boolean {
  if (getErrorStatus(error) === 401) {
    return true;
  }

  const message = collectErrorText(error).join(' ').toLowerCase();
  return (
    message.includes('401') ||
    message.includes('unauthorized') ||
    message.includes('missing or invalid authorization token') ||
    message.includes('invalid jwt') ||
    message.includes('jwt expired') ||
    message.includes('invalid token') ||
    message.includes('token expired') ||
    message.includes('auth session missing') ||
    message.includes('user not found')
  );
}

export function registerUnauthorizedSessionHandler(
  handler: UnauthorizedSessionHandler,
): () => void {
  unauthorizedSessionHandler = handler;

  return () => {
    if (unauthorizedSessionHandler === handler) {
      unauthorizedSessionHandler = null;
    }
  };
}

export function resetUnauthorizedSessionHandling(): void {
  isHandlingUnauthorizedSession = false;
}

export async function handleUnauthorizedSession(
  context?: UnauthorizedSessionContext,
): Promise<boolean> {
  if (isHandlingUnauthorizedSession) {
    return true;
  }

  if (!unauthorizedSessionHandler) {
    return false;
  }

  isHandlingUnauthorizedSession = true;
  try {
    await unauthorizedSessionHandler(context);
    return true;
  } catch {
    return false;
  }
}

export async function handleUnauthorizedSessionIfNeeded(
  error: unknown,
  context?: UnauthorizedSessionContext,
): Promise<boolean> {
  if (!isUnauthorizedError(error)) {
    return false;
  }

  return handleUnauthorizedSession({
    ...context,
    error,
  });
}

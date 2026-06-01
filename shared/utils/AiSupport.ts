import { invokeAiFunction } from '@/shared/utils/AiClient';
import { isNative } from '@/shared/utils/Platform';

export function isAICategorizeSupported(): boolean {
  return isNative || typeof fetch !== 'undefined';
}

export async function testAIConnection(): Promise<{ success: boolean; message: string }> {
  const result = await invokeAiFunction<
    { data: string; format: string },
    { success: true; label: string; category: string } | { success: false; error: string }
  >('ai-qr-codes-label', { data: 'test', format: 'QR_CODE' });

  if (!result.ok) {
    if (result.status !== null) {
      return {
        success: false,
        message: `API Error ${result.status}: ${result.errorText ?? ''}`,
      };
    }

    return {
      success: false,
      message: `Connection test failed: ${result.errorText ?? 'Unknown error'}`,
    };
  }

  if (result.data?.success !== true) {
    return {
      success: false,
      message: `Connection test failed: ${result.data?.error || 'Unknown error'}`,
    };
  }

  const content = result.data.label;
  return {
    success: true,
    message: `API connection successful. Response: "${content}"`,
  };
}

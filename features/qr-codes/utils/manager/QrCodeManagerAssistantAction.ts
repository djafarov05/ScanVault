type QrManagerAssistantActionHandler = () => void | Promise<void>;

let registeredHandler: QrManagerAssistantActionHandler | null = null;
let hasPendingTrigger = false;
let isExecuting = false;

const executeHandler = async (handler: QrManagerAssistantActionHandler): Promise<void> => {
  if (isExecuting) {
    return;
  }

  isExecuting = true;
  try {
    await handler();
  } catch {
    // Assistant-triggered actions are best effort.
  } finally {
    isExecuting = false;
  }
};

export const registerQrManagerAssistantActionHandler = (
  handler: QrManagerAssistantActionHandler,
): (() => void) => {
  registeredHandler = handler;

  if (hasPendingTrigger) {
    hasPendingTrigger = false;
    void executeHandler(handler);
  }

  return () => {
    if (registeredHandler === handler) {
      registeredHandler = null;
    }
  };
};

export const triggerQrManagerAssistantAction = async (): Promise<void> => {
  const handler = registeredHandler;
  if (!handler) {
    hasPendingTrigger = true;
    return;
  }

  await executeHandler(handler);
};

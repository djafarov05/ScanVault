import { useMemo } from 'react';
import { ArrowLeftRight, Palette, Sparkles, Trash2 } from 'lucide-react-native';
import type { SettingItem, SettingsItemsOptions } from '@/features/settings/types/Settings';

type InteractionOptions = Pick<
  SettingsItemsOptions,
  | 'aiCategorizationEnabled'
  | 'getThemeName'
  | 'handleTestAiConnection'
  | 'handleToggleAiCategorization'
  | 'handleToggleSwipeDeleteConfirmation'
  | 'handleToggleSwipeInteractions'
  | 'openThemePicker'
  | 'swipeDeleteConfirmationEnabled'
  | 'swipeInteractionsEnabled'
  | 't'
  | 'themeId'
>;

export function useSettingsInteractionItems({
  aiCategorizationEnabled,
  getThemeName,
  handleTestAiConnection,
  handleToggleAiCategorization,
  handleToggleSwipeDeleteConfirmation,
  handleToggleSwipeInteractions,
  openThemePicker,
  swipeDeleteConfirmationEnabled,
  swipeInteractionsEnabled,
  t,
  themeId,
}: InteractionOptions) {
  return useMemo<SettingItem[]>(
    () => [
      {
        id: 'theme',
        icon: Palette,
        title: t('settings.theme'),
        subtitle: getThemeName(themeId),
        onPress: openThemePicker,
        showChevron: true,
      },
      {
        id: 'ai-categorization',
        icon: Sparkles,
        title: t('settings.aiCategorization'),
        subtitle: aiCategorizationEnabled
          ? t('settings.aiCategorizationEnabled')
          : t('settings.aiCategorizationDisabled'),
        onPress: handleToggleAiCategorization,
        showChevron: false,
        toggle: true,
        toggleValue: aiCategorizationEnabled,
      },
      {
        id: 'swipe-interactions',
        icon: ArrowLeftRight,
        title: t('settings.swipeInteractions'),
        subtitle: swipeInteractionsEnabled
          ? t('settings.swipeInteractionsEnabled')
          : t('settings.swipeInteractionsDisabled'),
        onPress: handleToggleSwipeInteractions,
        showChevron: false,
        toggle: true,
        toggleValue: swipeInteractionsEnabled,
      },
      {
        id: 'delete-confirmation',
        icon: Trash2,
        title: t('settings.deleteConfirmationPrompt'),
        subtitle: swipeDeleteConfirmationEnabled
          ? t('settings.deleteConfirmationPromptEnabled')
          : t('settings.deleteConfirmationPromptDisabled'),
        onPress: handleToggleSwipeDeleteConfirmation,
        showChevron: false,
        toggle: true,
        toggleValue: swipeDeleteConfirmationEnabled,
      },
      {
        id: 'test-ai-connection',
        icon: Sparkles,
        title: t('settings.testAIConnection'),
        subtitle: t('settings.testAIConnectionSubtitle'),
        onPress: handleTestAiConnection,
        showChevron: false,
      },
    ],
    [
      aiCategorizationEnabled,
      getThemeName,
      handleTestAiConnection,
      handleToggleAiCategorization,
      handleToggleSwipeDeleteConfirmation,
      handleToggleSwipeInteractions,
      openThemePicker,
      swipeDeleteConfirmationEnabled,
      swipeInteractionsEnabled,
      t,
      themeId,
    ],
  );
}

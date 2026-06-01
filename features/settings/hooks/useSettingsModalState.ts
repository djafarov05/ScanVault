import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';

export function useSettingsModalState() {
  const [showLanguagePicker, setShowLanguagePicker] = useState(false);
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showInteractionSettingsModal, setShowInteractionSettingsModal] = useState(false);
  const [showExportFormatModal, setShowExportFormatModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useFocusEffect(
    useCallback(() => {
      return () => {
        setShowInteractionSettingsModal(false);
        setShowThemePicker(false);
        setShowExportFormatModal(false);
        setShowDeleteConfirm(false);
      };
    }, []),
  );

  return {
    showDeleteConfirm,
    setShowDeleteConfirm,
    showExportFormatModal,
    setShowExportFormatModal,
    showInteractionSettingsModal,
    setShowInteractionSettingsModal,
    showLanguagePicker,
    setShowLanguagePicker,
    showThemePicker,
    setShowThemePicker,
  };
}

import { useCallback, useRef, useState } from 'react';
import { Animated } from 'react-native';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { normalizeQrCodeCategory } from '@/features/qr-codes/utils/format/QrCodeCategories';
import { isNative } from '@/shared/utils/Platform';

const QR_EDIT_MODAL_OPEN_ANIMATION_MS = 220;
const QR_EDIT_MODAL_CLOSE_ANIMATION_MS = 160;
const QR_EDIT_MODAL_INITIAL_SCALE = 0.94;

export function useQrCodeManagerEditModal() {
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingCode, setEditingCode] = useState<SavedCode | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [labelError, setLabelError] = useState<string | null>(null);
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(QR_EDIT_MODAL_INITIAL_SCALE)).current;

  const openEditModal = useCallback(
    (code: SavedCode) => {
      setEditingCode(code);
      setEditLabel(code.label);
      setEditCategory(normalizeQrCodeCategory(code.category));
      setLabelError(null);
      slideAnim.stopAnimation();
      scaleAnim.stopAnimation();
      slideAnim.setValue(0);
      scaleAnim.setValue(QR_EDIT_MODAL_INITIAL_SCALE);
      setShowEditModal(true);
      requestAnimationFrame(() => {
        Animated.parallel([
          Animated.timing(slideAnim, {
            toValue: 1,
            duration: QR_EDIT_MODAL_OPEN_ANIMATION_MS,
            useNativeDriver: isNative,
          }),
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: QR_EDIT_MODAL_OPEN_ANIMATION_MS,
            useNativeDriver: isNative,
          }),
        ]).start();
      });
    },
    [scaleAnim, slideAnim],
  );

  const closeEditModal = useCallback(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: QR_EDIT_MODAL_CLOSE_ANIMATION_MS,
        useNativeDriver: isNative,
      }),
      Animated.timing(scaleAnim, {
        toValue: QR_EDIT_MODAL_INITIAL_SCALE,
        duration: QR_EDIT_MODAL_CLOSE_ANIMATION_MS,
        useNativeDriver: isNative,
      }),
    ]).start(() => {
      setShowEditModal(false);
      slideAnim.setValue(0);
      scaleAnim.setValue(QR_EDIT_MODAL_INITIAL_SCALE);
      setEditingCode(null);
      setEditLabel('');
      setEditCategory('');
      setLabelError(null);
    });
  }, [scaleAnim, slideAnim]);

  const handleEditLabelChange = useCallback((text: string) => {
    setEditLabel(text);
    setLabelError((currentError) => (currentError ? null : currentError));
  }, []);

  return {
    showEditModal,
    editingCode,
    editLabel,
    editCategory,
    labelError,
    slideAnim,
    scaleAnim,
    openEditModal,
    closeEditModal,
    handleEditLabelChange,
    setEditCategory,
    setLabelError,
  };
}

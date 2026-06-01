import { useCallback } from 'react';
import type { Dispatch, MutableRefObject, SetStateAction } from 'react';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import { normalizeQrCodeCategory } from '@/features/qr-codes/utils/format/QrCodeCategories';

type UseQrCodeManagerEditSaveOptions = {
  bumpRemoteMutationEpoch: () => number;
  closeEditModal: () => void;
  codeMatchesFilter: (code: SavedCode, filter: string) => boolean;
  codeMatchesSearch: (code: SavedCode, search: string) => boolean;
  editCategory: string;
  editingCode: SavedCode | null;
  editLabel: string;
  effectiveSearchQuery: string;
  isRemoteDataMode: boolean;
  latestProviderSavedCodesRef: MutableRefObject<SavedCode[]>;
  selectedFilter: string;
  setLabelError: Dispatch<SetStateAction<string | null>>;
  setRemoteCodes: Dispatch<SetStateAction<SavedCode[]>>;
  setRemoteSearchCodes: Dispatch<SetStateAction<SavedCode[]>>;
  t: (key: string) => string;
  updateSavedCode: (code: SavedCode) => Promise<void>;
  upsertRemoteCode: (codes: SavedCode[], code: SavedCode) => SavedCode[];
};

export function useQrCodeManagerEditSave({
  bumpRemoteMutationEpoch,
  closeEditModal,
  codeMatchesFilter,
  codeMatchesSearch,
  editCategory,
  editingCode,
  editLabel,
  effectiveSearchQuery,
  isRemoteDataMode,
  latestProviderSavedCodesRef,
  selectedFilter,
  setLabelError,
  setRemoteCodes,
  setRemoteSearchCodes,
  t,
  updateSavedCode,
  upsertRemoteCode,
}: UseQrCodeManagerEditSaveOptions) {
  return useCallback(() => {
    setLabelError(null);

    if (!editLabel.trim()) {
      setLabelError(t('common.enterLabelForCode'));
      return;
    }

    if (!editingCode) {
      return;
    }

    const updatedCode: SavedCode = {
      ...editingCode,
      label: editLabel.trim(),
      category: normalizeQrCodeCategory(editCategory),
    };

    if (isRemoteDataMode) {
      bumpRemoteMutationEpoch();
      const matchesFilter = codeMatchesFilter(updatedCode, selectedFilter);
      setRemoteCodes((currentCodes) => {
        if (!matchesFilter) {
          return currentCodes.filter((code) => code.id !== updatedCode.id);
        }
        return upsertRemoteCode(currentCodes, updatedCode);
      });

      if (effectiveSearchQuery.length > 0) {
        const matchesSearch = codeMatchesSearch(updatedCode, effectiveSearchQuery) && matchesFilter;
        setRemoteSearchCodes((currentCodes) => {
          const filteredCodes = currentCodes.filter((code) => code.id !== updatedCode.id);
          if (!matchesSearch) {
            return filteredCodes;
          }
          return upsertRemoteCode(filteredCodes, updatedCode);
        });
      }
    }

    void updateSavedCode(updatedCode).finally(() => {
      if (!isRemoteDataMode) return;
      const persistedCode = latestProviderSavedCodesRef.current.find(
        (code) => code.id === updatedCode.id,
      );
      if (persistedCode) {
        setRemoteCodes((currentCodes) => upsertRemoteCode(currentCodes, persistedCode));
      }
    });

    closeEditModal();
  }, [
    bumpRemoteMutationEpoch,
    closeEditModal,
    codeMatchesFilter,
    codeMatchesSearch,
    editCategory,
    editingCode,
    editLabel,
    effectiveSearchQuery,
    isRemoteDataMode,
    latestProviderSavedCodesRef,
    selectedFilter,
    setLabelError,
    setRemoteCodes,
    setRemoteSearchCodes,
    t,
    updateSavedCode,
    upsertRemoteCode,
  ]);
}

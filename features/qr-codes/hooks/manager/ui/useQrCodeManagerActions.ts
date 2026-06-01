import { useCallback } from 'react';
import type { MutableRefObject } from 'react';
import type { useApp } from '@/providers/app-provider';
import type { useI18n } from '@/shared/hooks/useI18n';
import type { useQrCodeManagerDeletingState } from '@/features/qr-codes/hooks/manager/delete/useQrCodeManagerDeletingState';
import type { useQrCodeManagerEditModal } from '@/features/qr-codes/hooks/manager/edit/useQrCodeManagerEditModal';
import type { useQrCodeManagerEntryAnimations } from '@/features/qr-codes/hooks/manager/animation/useQrCodeManagerEntryAnimations';
import type { useQrCodeManagerListModel } from '@/features/qr-codes/hooks/manager/list/useQrCodeManagerListModel';
import type { QrCodeManagerRemoteMutations } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteMutations';
import type { QrCodeManagerRemotePages } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemotePages';
import type { QrCodeManagerRemoteState } from '@/features/qr-codes/hooks/manager/remote/useQrCodeManagerRemoteState';
import type { QrCodeManagerCodeOperations } from '@/features/qr-codes/hooks/manager/data/useQrCodeManagerCodeOperations';
import type { useQrCodeManagerToolbarState } from '@/features/qr-codes/hooks/manager/ui/useQrCodeManagerToolbarState';
import { useQrCodeManagerDeleteAll } from '@/features/qr-codes/hooks/manager/delete/useQrCodeManagerDeleteAll';
import { useQrCodeManagerDeleteControls } from '@/features/qr-codes/hooks/manager/delete/useQrCodeManagerDeleteControls';
import { useQrCodeManagerEditSave } from '@/features/qr-codes/hooks/manager/edit/useQrCodeManagerEditSave';

type UseQrCodeManagerActionsOptions = {
  app: ReturnType<typeof useApp>;
  deleting: ReturnType<typeof useQrCodeManagerDeletingState>;
  edit: ReturnType<typeof useQrCodeManagerEditModal>;
  effectiveSearchQuery: string;
  entry: ReturnType<typeof useQrCodeManagerEntryAnimations>;
  isRemoteDataMode: boolean;
  latestProviderSavedCodesRef: MutableRefObject<ReturnType<typeof useApp>['savedCodes']>;
  list: ReturnType<typeof useQrCodeManagerListModel>;
  mutations: QrCodeManagerRemoteMutations;
  operations: QrCodeManagerCodeOperations;
  pages: QrCodeManagerRemotePages;
  remote: QrCodeManagerRemoteState;
  t: ReturnType<typeof useI18n>['t'];
  toolbar: ReturnType<typeof useQrCodeManagerToolbarState>;
};

export function useQrCodeManagerActions({
  app,
  deleting,
  edit,
  effectiveSearchQuery,
  entry,
  isRemoteDataMode,
  latestProviderSavedCodesRef,
  list,
  mutations,
  operations,
  pages,
  remote,
  t,
  toolbar,
}: UseQrCodeManagerActionsOptions) {
  const handleSaveEdit = useQrCodeManagerEditSave({
    ...edit,
    ...remote,
    ...mutations,
    ...operations,
    effectiveSearchQuery,
    isRemoteDataMode,
    latestProviderSavedCodesRef,
    selectedFilter: toolbar.selectedFilter,
    t,
    updateSavedCode: app.updateSavedCode,
  });
  const resetToolbar = useCallback(() => {
    toolbar.setLocalCurrentPage(1);
    toolbar.setSearchQuery('');
    toolbar.setSelectedFilter('all');
  }, [toolbar.setLocalCurrentPage, toolbar.setSearchQuery, toolbar.setSelectedFilter]);
  const deleteAll = useQrCodeManagerDeleteAll({
    clearSavedCodes: app.clearSavedCodes,
    compareCodes: remote.compareCodesBySort,
    displayedCodes: list.displayedCodesForRender,
    isRemoteDataMode,
    latestProviderSavedCodesRef,
    mutations,
    remote,
    resetToolbar,
    savedCodes: app.savedCodes,
  });
  const deleteControls = useQrCodeManagerDeleteControls({
    ...deleting,
    ...entry,
    ...mutations,
    ...operations,
    ...pages,
    ...remote,
    deleteSavedCode: app.deleteSavedCode,
    displayedCodesForRender: list.displayedCodesForRender,
    effectiveSearchQuery,
    isRemoteDataMode,
    latestProviderSavedCodesRef,
    savedCodes: app.savedCodes,
    selectedFilter: toolbar.selectedFilter,
    setSwipeDeleteConfirmationEnabled: app.setSwipeDeleteConfirmationEnabled,
    swipeDeleteConfirmationEnabled: app.swipeDeleteConfirmationEnabled,
    swipeInteractionsEnabled: app.swipeInteractionsEnabled,
  });

  return { ...deleteAll, ...deleteControls, handleSaveEdit };
}

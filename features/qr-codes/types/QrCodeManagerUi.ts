import type React from 'react';
import type { Animated, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';
import type { useQrCodeManagerController } from '@/features/qr-codes/hooks/manager/controller/useQrCodeManagerController';
import type { SavedCode } from '@/features/qr-codes/types/SavedCode';
import type { SavedCodeSortField } from '@/features/qr-codes/types/SavedCodeQuery';
import type { AppTheme } from '@/shared/theme/types';
import type { SortOrder } from '@/shared/types/Sort';
import type { createStyles } from '@/features/qr-codes/screens/QrCodeManagerScreen.styles';

export type QrCodeManagerStyles = ReturnType<typeof createStyles>;

export type QrCodeManagerViewProps = ReturnType<typeof useQrCodeManagerController>;

export type QrCodeManagerAnimatedListItemProps = {
  code: SavedCode;
  languageCode: string;
  onEditCode: (code: SavedCode) => void;
  onDeleteCode: (codeId: string) => void;
  swipeInteractionsEnabled: boolean;
  isPrepared: boolean;
  isDeleting: boolean;
  shouldAnimate: boolean;
  animationIndex: number;
  onAnimationComplete: (codeId: string) => void;
  onDeleteAnimationComplete: (codeId: string) => void;
};

export type QrCodeManagerActionOverlayProps = {
  isImportingCodeFromGallery: boolean;
  isImportingFromGallery: boolean;
  galleryImportAnim: Animated.Value;
  onImportFromGallery: () => void;
  onScanCode: () => void;
  t: (key: string) => string;
  theme: AppTheme;
  styles: QrCodeManagerStyles;
};

export type QrCodeManagerHeaderControlsProps = {
  filters: string[];
  selectedFilter: string;
  shouldShowFilterControls: boolean;
  shouldShowHeaderActions: boolean;
  searchQuery: string;
  onSelectFilter: (filter: string) => void;
  onSearchQueryChange: (value: string) => void;
  onClearSearch: () => void;
  onOpenSortModal: () => void;
  onDeleteAllCodes: () => void;
  t: (key: string) => string;
  theme: AppTheme;
  styles: QrCodeManagerStyles;
};

export type QrCodeManagerControlModalsProps = {
  showSortModal: boolean;
  showDeleteAllModal: boolean;
  showDeleteCodeModal: boolean;
  deleteCodeLabel: string;
  disableDeleteConfirmOnConfirm: boolean;
  sortBy: SavedCodeSortField;
  sortOrder: SortOrder;
  onSortSelect: (type: SavedCodeSortField) => void;
  onCloseSortModal: () => void;
  onCloseDeleteCodeModal: () => void;
  onToggleDisableDeleteConfirmOnConfirm: () => void;
  onConfirmDeleteCode: () => void;
  onCloseDeleteAllModal: () => void;
  onConfirmDeleteAll: () => void;
  t: (key: string, options?: Record<string, unknown>) => string;
  theme: AppTheme;
  styles: QrCodeManagerStyles;
};

export type QrCodeManagerEditModalProps = {
  visible: boolean;
  slideAnim: Animated.Value;
  scaleAnim: Animated.Value;
  editLabel: string;
  labelError: string | null;
  editCategory: string;
  codeCategories: string[];
  onClose: () => void;
  onSave: () => void;
  onEditLabelChange: (text: string) => void;
  onSelectCategory: (category: string) => void;
  t: (key: string) => string;
  theme: AppTheme;
  styles: QrCodeManagerStyles;
};

export type QrCodeManagerListContentProps = {
  isInitialListLoading: boolean;
  isDeleteBackfillAwaiting: boolean;
  isSearchAwaitingBackend: boolean;
  displayedCodesForRender: SavedCode[];
  hasPendingCodeSkeletons: boolean;
  pendingCodeSkeletonItems: { id: string }[];
  activeSearchQuery: string;
  selectedFilter: string;
  listRevealOpacity: Animated.Value;
  listRevealScale: Animated.Value;
  listExtraData: unknown;
  currentLanguage: string;
  deletingCodeIdSet: Set<string>;
  preparedEntryIdSet: Set<string>;
  animatedEntryIdSet: Set<string>;
  swipeInteractionsEnabled: boolean;
  isRefreshing: boolean;
  isLoadingMore: boolean;
  iosPullToRefreshVisualHeight: Animated.Value;
  onEditCode: (code: SavedCode) => void;
  onDeleteCode: (codeId: string) => void;
  onAnimationComplete: (codeId: string) => void;
  onDeleteAnimationComplete: (codeId: string) => void;
  onRefresh: () => void;
  onListScrollBeginDrag: () => void;
  onListScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  onIosPullRelease: () => void;
  onLoadMoreItems: () => void;
  t: (key: string) => string;
  theme: AppTheme;
  styles: QrCodeManagerStyles;
};

export type QrCodeManagerRefreshableListProps = {
  data: SavedCode[];
  extraData?: unknown;
  emptyComponent?: React.ReactElement | null;
  listHeaderComponent?: React.ReactElement | null;
  hasListHeader?: boolean;
  theme: AppTheme;
  styles: QrCodeManagerStyles;
  keyExtractor: (item: SavedCode) => string;
  renderCodeItem: ({ item, index }: { item: SavedCode; index: number }) => React.ReactElement;
  isRefreshing: boolean;
  isLoadingMore: boolean;
  handleRefresh: () => void;
  handleListScrollBeginDrag: () => void;
  handleListScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  handleIosPullRelease: () => void;
  loadMoreItems: () => void;
  iosPullToRefreshVisualHeight: Animated.Value;
};

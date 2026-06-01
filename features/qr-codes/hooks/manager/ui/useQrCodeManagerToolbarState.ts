import { useCallback, useState } from 'react';
import type { SavedCodeSortField } from '@/features/qr-codes/types/SavedCodeQuery';
import type { SortOrder } from '@/shared/types/Sort';

type UseQrCodeManagerToolbarStateOptions = {
  closeActiveSwipeable: () => void;
  isRemoteDataMode: boolean;
};

export function useQrCodeManagerToolbarState({
  closeActiveSwipeable,
  isRemoteDataMode,
}: UseQrCodeManagerToolbarStateOptions) {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showSortModal, setShowSortModal] = useState(false);
  const [sortBy, setSortBy] = useState<SavedCodeSortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [localCurrentPage, setLocalCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');

  const handleSort = useCallback(
    (newSortBy: SavedCodeSortField) => {
      closeActiveSwipeable();
      if (sortBy === newSortBy) {
        setSortOrder((previous) => (previous === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortBy(newSortBy);
        setSortOrder('desc');
      }
      if (!isRemoteDataMode) {
        setLocalCurrentPage(1);
      }
      setShowSortModal(false);
    },
    [closeActiveSwipeable, isRemoteDataMode, sortBy],
  );
  const handleSelectFilter = useCallback(
    (filter: string) => {
      closeActiveSwipeable();
      setSelectedFilter(filter);
    },
    [closeActiveSwipeable],
  );
  const handleSearchQueryChange = useCallback(
    (query: string) => {
      closeActiveSwipeable();
      setSearchQuery(query);
    },
    [closeActiveSwipeable],
  );
  const handleClearSearch = useCallback(() => {
    closeActiveSwipeable();
    setSearchQuery('');
  }, [closeActiveSwipeable]);

  return {
    handleClearSearch,
    handleSearchQueryChange,
    handleSelectFilter,
    handleSort,
    localCurrentPage,
    searchQuery,
    selectedFilter,
    setLocalCurrentPage,
    setSearchQuery,
    setSelectedFilter,
    setShowSortModal,
    showSortModal,
    sortBy,
    sortOrder,
  };
}

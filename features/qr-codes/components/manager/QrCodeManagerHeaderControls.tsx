import React from 'react';
import { FlatList, Text, TouchableOpacity, View } from 'react-native';
import {
  ArrowUpDown,
  CreditCard,
  QrCode,
  Receipt,
  Search,
  Ticket,
  Trash2,
  X,
} from 'lucide-react-native';
import { ValidatedTextInput } from '@/shared/components/FieldValidation';
import { ShimmerTitleText } from '@/shared/components/ShimmerTitleText';
import type { QrCodeManagerHeaderControlsProps } from '@/features/qr-codes/types/QrCodeManagerUi';

export function QrCodeManagerHeaderControls({
  filters,
  selectedFilter,
  shouldShowFilterControls,
  shouldShowHeaderActions,
  searchQuery,
  onSelectFilter,
  onSearchQueryChange,
  onClearSearch,
  onOpenSortModal,
  onDeleteAllCodes,
  t,
  theme,
  styles,
}: QrCodeManagerHeaderControlsProps) {
  const getFilterIcon = (filter: string, isActive: boolean) => {
    const iconColor = isActive ? theme.colors.textOnPrimary : theme.colors.primary;
    if (filter === 'receipts') {
      return <Receipt size={16} color={iconColor} />;
    }
    if (filter === 'loyaltyCards') {
      return <CreditCard size={16} color={iconColor} />;
    }
    if (filter === 'tickets') {
      return <Ticket size={16} color={iconColor} />;
    }
    return <QrCode size={16} color={iconColor} />;
  };

  return (
    <>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <ShimmerTitleText
            text={t('tabs.qrManager')}
            style={styles.title}
            baseColor={theme.colors.textPrimary}
            highlightColor={theme.colors.primary}
          />
          {shouldShowHeaderActions && (
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.sortButton} onPress={onOpenSortModal}>
                <ArrowUpDown size={20} color={theme.colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.deleteAllButton} onPress={onDeleteAllCodes}>
                <Trash2 size={18} color={theme.colors.danger} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>

      {shouldShowFilterControls && (
        <View style={styles.filtersContainer}>
          <FlatList
            data={filters}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.filterChip, selectedFilter === item && styles.activeFilterChip]}
                onPress={() => onSelectFilter(item)}
              >
                {getFilterIcon(item, selectedFilter === item)}
                <Text
                  style={[styles.filterText, selectedFilter === item && styles.activeFilterText]}
                >
                  {t(`qrManager.${item}`)}
                </Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={styles.filtersContent}
          />
        </View>
      )}

      {shouldShowFilterControls && (
        <View style={styles.searchContainer}>
          <View style={styles.searchInputContainer}>
            <Search size={20} color={theme.colors.iconSecondary} style={styles.searchIcon} />
            <ValidatedTextInput
              containerStyle={styles.searchInputWrapper}
              style={styles.searchInput}
              placeholder={t('qrManager.searchPlaceholder')}
              placeholderTextColor={theme.colors.inputPlaceholder}
              value={searchQuery}
              onChangeText={onSearchQueryChange}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity style={styles.clearSearchButton} onPress={onClearSearch}>
                <X size={16} color={theme.colors.iconSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </>
  );
}

import React from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { AppModeBeaverBadge } from '@/features/settings/components/layout/AppModeBeaverBadge';
import { SettingsItemRow } from '@/features/settings/components/items/SettingsItemRow';
import type { SettingsGroupsListProps } from '@/features/settings/components/layout/SettingsView.types';

export function SettingsGroupsList({
  appMode,
  handleCopySignedInEmail,
  isAuthenticated,
  settingsGroups,
  signedInEmail,
  styles,
  theme,
}: SettingsGroupsListProps) {
  return (
    <ScrollView
      style={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 140 }}
    >
      {settingsGroups.map((group) => (
        <View key={group.id} style={styles.group}>
          {group.id === 'app-mode' ? (
            <View style={styles.appModeTitleRow}>
              <Text style={[styles.groupTitle, styles.groupTitleInline]}>{group.title}</Text>
              <View style={styles.appModeOrbWrap}>
                <AppModeBeaverBadge appMode={appMode} />
              </View>
            </View>
          ) : group.id === 'account' && isAuthenticated && signedInEmail.length > 0 ? (
            <View style={styles.groupTitleRow}>
              <Text style={[styles.groupTitle, styles.groupTitleInline]}>{group.title}</Text>
              <TouchableOpacity
                style={styles.groupMetaBadge}
                activeOpacity={0.78}
                onPress={() => {
                  void handleCopySignedInEmail();
                }}
              >
                <Text style={styles.groupMetaText} numberOfLines={1} ellipsizeMode="middle">
                  {signedInEmail}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text style={styles.groupTitle}>{group.title}</Text>
          )}
          {group.items.map((item) => (
            <SettingsItemRow key={item.id} item={item} styles={styles} theme={theme} />
          ))}
        </View>
      ))}
    </ScrollView>
  );
}

import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/shared/config';
import { useTheme } from '@/shared/lib/theme';
import { ThemedText } from '@/shared/ui';

/**
 * 観光スポットの閲覧数「閲覧数 ○回」の行（観光一覧のカード・詳細で共通、#836 / #845）。
 *
 * 閲覧数が取れていないとき（`undefined`）は何も表示しない。閲覧がまだ無い `0` は取れた値なので表示する。
 */
export function SpotViewCount({ viewCount }: { viewCount: number | undefined }) {
  const theme = useTheme();
  const { t } = useTranslation();

  if (typeof viewCount !== 'number') {
    return null;
  }

  return (
    <View style={styles.row} testID="spot-view-count">
      <SymbolView
        tintColor={theme.textSecondary}
        name={{ ios: 'eye', android: 'visibility', web: 'visibility' }}
        size={14}
      />
      <ThemedText type="small" themeColor="textSecondary">
        {t('tourism.spot.viewCount', { count: viewCount })}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
});

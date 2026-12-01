import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet } from 'react-native';

import { Spacing } from '@/shared/config';

const CROWN_COLOR = '#F5A623';

/**
 * 観光一覧の右上に置く、人気ランキング画面への入口（王冠マーク、#844）。
 */
export function SpotRankingButton() {
  const { t } = useTranslation();

  return (
    <Pressable
      style={styles.button}
      onPress={() => router.push('/tourism/ranking')}
      accessibilityRole="button"
      accessibilityLabel={t('tourism.ranking.title')}
    >
      <SymbolView
        name={{ ios: 'crown.fill', android: 'crown', web: 'crown' }}
        tintColor={CROWN_COLOR}
        size={24}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: Spacing.two,
  },
});

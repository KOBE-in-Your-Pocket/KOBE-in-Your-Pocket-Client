import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/shared/config';
import { ThemedText, ThemedView } from '@/shared/ui';

import { useSpotSortStore } from '../../store/use-spot-sort-store';

import { ACCENT_COLOR, styles } from '../styles/ranking-screen.styles';

import { SpotList } from './spot-list';

function goBack() {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace('/(tabs)/tourism');
  }
}

function Header() {
  const { t } = useTranslation();

  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        onPress={goBack}
        hitSlop={Spacing.two}
        style={styles.backRow}
      >
        <SymbolView
          name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
          tintColor={ACCENT_COLOR}
          size={18}
        />
        <ThemedText style={styles.backLabel}>{t('common.back')}</ThemedText>
      </Pressable>
      <ThemedText type="subtitle" style={styles.title} accessibilityRole="header">
        {t('tourism.ranking.title')}
      </ThemedText>
    </View>
  );
}

/**
 * 観光スポットの人気ランキング画面（#844）。観光一覧の王冠マークから遷移する。
 *
 * レイアウトは観光一覧と同じ {@link SpotList} を使うが、ジャンルの絞り込みは出さず、
 * 表示中は常に閲覧数順（ranking）に並べる。他画面（観光一覧）の並びに影響しないよう、
 * 画面を離れるときは `useSpotSortStore` を元の「すべて」に戻す。
 */
export function RankingScreen() {
  useEffect(() => {
    useSpotSortStore.getState().setSortOrder('ranking');
    return () => {
      useSpotSortStore.getState().setSortOrder('all');
    };
  }, []);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <Header />
        <SpotList showGenreFilter={false} showHeader={false} />
      </SafeAreaView>
    </ThemedView>
  );
}

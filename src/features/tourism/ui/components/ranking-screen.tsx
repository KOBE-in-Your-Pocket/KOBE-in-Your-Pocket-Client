import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Spacing } from '@/shared/config';
import { ThemedText, ThemedView } from '@/shared/ui';

import { useGenreFilterStore } from '../../store/use-genre-filter-store';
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
 * レイアウトは観光一覧と同じ {@link SpotList} を使うが、ジャンルの絞り込みチップは出さず、
 * 全ジャンルを対象に常に閲覧数順（ranking）で並べる。`SpotList` は内部で観光一覧と共有の
 * `useFilteredSpots()`（ジャンル絞り込み）を使うため、観光一覧で絞り込んだジャンルが
 * そのまま引き継がれてしまう（CodeRabbit #852 指摘）。表示中はジャンルを「すべて」に
 * 強制し、観光一覧（他画面）の選択に影響しないよう、画面を離れるときは並び・ジャンルの
 * どちらも元の状態に戻す。
 */
export function RankingScreen() {
  useEffect(() => {
    const previousGenre = useGenreFilterStore.getState().selectedGenre;
    useGenreFilterStore.getState().setSelectedGenre('all');
    useSpotSortStore.getState().setSortOrder('ranking');
    return () => {
      useGenreFilterStore.getState().setSelectedGenre(previousGenre);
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

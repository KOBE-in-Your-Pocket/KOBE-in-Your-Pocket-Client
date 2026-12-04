import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/shared/config';
import { useTheme } from '@/shared/lib/theme';
import { ThemedView } from '@/shared/ui';

import { ListGenreFilter } from './list-genre-filter';
import { ListModeToggle } from './list-mode-toggle';
import { LIST_HEADER_TOP_PADDING } from './list-header-layout';
import { ListRankingButton } from './list-ranking-button';
import { SwitchableList } from './switchable-list';

/**
 * 観光スポット・避難所の一覧画面。
 *
 * 画面上部の装飾タイトルは置かない。どの画面かは下のタブで分かり、
 * タイトルの分だけ一覧を広く見せるため。ジャンルの絞り込みを一番上に置く。
 * 観光モードのときだけ、タブの右上にランキング画面（#844）への入口を固定表示する。
 */
export function ListScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ThemedView style={styles.container}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + LIST_HEADER_TOP_PADDING,
            backgroundColor: theme.background,
          },
        ]}
      >
        <ListGenreFilter />
      </View>
      <SwitchableList />
      <ListRankingButton />
      {/* モードトグルは右下に固定表示（スクロールに追従しないようリストの外＝container 直下に置く）。 */}
      <ListModeToggle />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // 左右の余白はチップ行のスクロールの中身側に付ける（list-genre-filter.tsx）。
  // ここで付けると、チップが画面端の手前で切れて見える。
  header: {
    paddingBottom: Spacing.two,
  },
});

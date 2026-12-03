import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/shared/config';
import { useTheme } from '@/shared/lib/theme';
import { ThemedView } from '@/shared/ui';

import { ListGenreFilter } from './list-genre-filter';
import { ListModeToggle } from './list-mode-toggle';
import { ListRankingButton, RANKING_BUTTON_CLEARANCE } from './list-ranking-button';
import { SwitchableList } from './switchable-list';

// ジャンル行の横スクロールが、右上に固定表示したランキングボタンの下まで出ないように、
// header 自体の paddingHorizontal（右）を超えて必要な分だけ追加で空ける
// （CodeRabbit #852 指摘：重ならないようにするため）。
const GENRE_FILTER_EXTRA_RIGHT_PADDING = Math.max(0, RANKING_BUTTON_CLEARANCE - Spacing.four);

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
          // 上端の余白は、ホーム画面のタイトル位置（SafeArea + padding 24 + marginTop 4）と揃える。
          {
            paddingTop: insets.top + Spacing.four + Spacing.one,
            backgroundColor: theme.background,
          },
        ]}
      >
        <View style={styles.genreFilterRow}>
          <ListGenreFilter />
        </View>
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
  header: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
  genreFilterRow: {
    paddingRight: GENRE_FILTER_EXTRA_RIGHT_PADDING,
  },
});

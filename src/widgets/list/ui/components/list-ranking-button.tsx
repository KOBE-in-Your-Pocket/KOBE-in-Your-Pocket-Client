import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RANKING_BUTTON_SIZE, SpotRankingButton } from '@/features/tourism';
import { Spacing } from '@/shared/config';

import { useListModeStore } from '../../store/use-list-mode-store';
import { LIST_HEADER_TOP_PADDING } from './list-header-layout';

/** ボタンの右端（画面右端からの余白）。 */
const RIGHT_OFFSET = Spacing.three;

/**
 * SafeArea 上端からのボタンの位置。ボタンの下端がチップ行の上端にちょうど来るようにする。
 * チップ行と縦に重ならないので、チップ行は右端まで使える（ボタン下に空白を作らない）。
 * LIST_HEADER_TOP_PADDING はボタンの高さ以上なので 0 以上になり、ボタンはセーフエリアからはみ出さない。
 */
const TOP_OFFSET = LIST_HEADER_TOP_PADDING - RANKING_BUTTON_SIZE;

/**
 * タブの右上に固定表示する、ランキング画面への入口（#844）。
 * 観光モードのときだけ出す。避難所モードには対応するランキングが無い。
 * スクロールに追従しないようリストの外（container 直下）に置く。
 */
export function ListRankingButton() {
  const listMode = useListModeStore((state) => state.listMode);
  const insets = useSafeAreaInsets();

  if (listMode !== 'tourism') return null;

  return (
    <View testID="list-ranking-button" style={[styles.container, { top: insets.top + TOP_OFFSET }]}>
      <SpotRankingButton />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: RIGHT_OFFSET,
    zIndex: 1,
  },
});

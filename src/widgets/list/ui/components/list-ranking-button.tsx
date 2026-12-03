import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RANKING_BUTTON_SIZE, SpotRankingButton } from '@/features/tourism';
import { Spacing } from '@/shared/config';

import { useListModeStore } from '../../store/use-list-mode-store';

/** ボタンの右端（画面右端からの余白）。 */
const RIGHT_OFFSET = Spacing.three;

/**
 * ボタンが画面右端から占める幅（余白＋ボタン本体）。
 * ジャンル行の横スクロールがここまで出ないよう、list-screen.tsx で余白を確保する
 * ために公開する（CodeRabbit #852 指摘：重ならないようにするため）。
 */
export const RANKING_BUTTON_CLEARANCE = RIGHT_OFFSET + RANKING_BUTTON_SIZE;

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
    <View style={[styles.container, { top: insets.top + Spacing.two }]}>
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

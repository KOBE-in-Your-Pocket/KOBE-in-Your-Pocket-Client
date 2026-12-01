import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SpotRankingButton } from '@/features/tourism';
import { Spacing } from '@/shared/config';

import { useListModeStore } from '../../store/use-list-mode-store';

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
    right: Spacing.three,
    zIndex: 1,
  },
});

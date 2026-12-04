import { StyleSheet } from 'react-native';

import { DisasterFilter } from '@/features/evacuation';
import { GenreFilter } from '@/features/tourism';
import { Spacing } from '@/shared/config';

import { useListModeStore } from '../../store/use-list-mode-store';

/**
 * リストタブの固定ヘッダーに出す絞り込みチップ。
 * 観光モードではジャンル、避難所モードでは災害種別のチップを出す。
 * リストと一緒にスクロールしないよう、各リストには `showGenreFilter` / `showDisasterFilter` を
 * false で渡し、ここで出す。
 *
 * チップ行は画面の左右端までスクロールさせ、端の手前で切れて見えないようにする。
 * そのため左右の余白はヘッダーではなくスクロールの中身側に付ける。
 */
export function ListGenreFilter() {
  const listMode = useListModeStore((state) => state.listMode);
  return listMode === 'tourism' ? (
    <GenreFilter contentContainerStyle={styles.chipRow} />
  ) : (
    <DisasterFilter contentContainerStyle={styles.chipRow} />
  );
}

const styles = StyleSheet.create({
  chipRow: {
    paddingHorizontal: Spacing.four,
  },
});

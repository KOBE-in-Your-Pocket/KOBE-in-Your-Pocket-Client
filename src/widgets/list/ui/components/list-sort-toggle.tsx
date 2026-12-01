import { SpotSortToggle } from '@/features/tourism';

import { useListModeStore } from '../../store/use-list-mode-store';

/**
 * リストタブの固定ヘッダーに出す並び替えの切り替え（#844）。
 * 観光モードのときだけ、観光一覧の並び（すべて・ランキング）を切り替えるトグルを出す。
 * 避難所モードには対応する並び替えが無いため何も出さない。
 */
export function ListSortToggle() {
  const listMode = useListModeStore((state) => state.listMode);
  return listMode === 'tourism' ? <SpotSortToggle /> : null;
}

import { StyleSheet } from 'react-native';

import { Spacing } from '@/shared/config';

/** 地図上部に浮かせるアイコンボタン（MapSettingsButton）の一辺。 */
export const MAP_FLOATING_BUTTON_SIZE = 40;

/** 検索バーの高さ。天気マーク・0件案内を検索バー直下に置くときの位置計算にも使う。 */
export const MAP_SEARCH_BAR_HEIGHT = 52;

export const styles = StyleSheet.create({
  // 地図上部に浮かせる検索バー。top は insets.top を加算して動的に設定する（MapSettingsButton と同じ）。
  // 右側はハンバーガーボタン1個分の幅を空ける（避難所モードで横に並べるため。観光モードも同じ幅にして揃える、#860）。
  container: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three + MAP_FLOATING_BUTTON_SIZE + Spacing.two,
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: MAP_SEARCH_BAR_HEIGHT,
    borderRadius: 26,
    paddingHorizontal: Spacing.three,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  clearButton: {
    marginLeft: Spacing.two,
  },
});

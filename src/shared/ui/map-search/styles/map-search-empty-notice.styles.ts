import { StyleSheet } from 'react-native';

import { Spacing } from '@/shared/config';

export const styles = StyleSheet.create({
  // top は検索バーと同じ insets.top + Spacing.three を基準に、MAP_SEARCH_BAR_HEIGHT 分下げて動的に設定する。
  container: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three,
    zIndex: 1,
    borderRadius: 12,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  // #703: 案内の下に出す操作ボタン。文言とのすき間だけ空け、タップ領域はテキストの幅に合わせる。
  action: {
    marginTop: Spacing.one,
    alignSelf: 'flex-start',
  },
});

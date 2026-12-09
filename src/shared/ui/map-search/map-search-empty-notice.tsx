import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { styles } from './styles/map-search-empty-notice.styles';
import { MAP_SEARCH_BAR_HEIGHT } from './styles/map-search-bar.styles';

import { Spacing } from '@/shared/config';
import { useTheme } from '@/shared/lib/theme';
import { ThemedText } from '../themed/themed-text';

export type MapSearchEmptyNoticeProps = {
  message: string;
  /** 検索バー直下から、さらに下げる量（検索バーとの間に別の要素を挟むとき用）。 */
  topOffset?: number;
};

/**
 * 検索結果が0件のとき、検索バー直下に案内を表示する見た目だけのコンポーネント（#863）。
 * 出すかどうかの判定は呼び出し側（各 feature）が shouldShowNoResultsNotice で行う。
 */
export function MapSearchEmptyNotice({ message, topOffset = 0 }: MapSearchEmptyNoticeProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ThemedText
      themeColor="textSecondary"
      style={[
        styles.container,
        {
          top: insets.top + Spacing.three + MAP_SEARCH_BAR_HEIGHT + Spacing.two + topOffset,
          backgroundColor: theme.backgroundElement,
        },
      ]}
    >
      {message}
    </ThemedText>
  );
}

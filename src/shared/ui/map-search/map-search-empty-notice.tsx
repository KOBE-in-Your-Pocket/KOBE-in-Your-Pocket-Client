import { Pressable, View } from 'react-native';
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
  /** 案内の下に出す任意の操作ボタン（#703）。渡さなければ今までどおり文言のみを表示する。 */
  action?: { label: string; onPress: () => void };
};

/**
 * 検索結果が0件のとき、検索バー直下に案内を表示するコンポーネント（#863）。
 * 出すかどうかの判定は呼び出し側（各 feature）が shouldShowNoResultsNotice で行う。
 * action を渡すと、案内の下に操作ボタンを出す（#703）。
 */
export function MapSearchEmptyNotice({
  message,
  topOffset = 0,
  action,
}: MapSearchEmptyNoticeProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      testID="map-search-empty-notice"
      style={[
        styles.container,
        {
          top: insets.top + Spacing.three + MAP_SEARCH_BAR_HEIGHT + Spacing.two + topOffset,
          backgroundColor: theme.backgroundElement,
        },
      ]}
    >
      <ThemedText themeColor="textSecondary">{message}</ThemedText>
      {action ? (
        <Pressable
          onPress={action.onPress}
          style={styles.action}
          accessibilityRole="button"
          accessibilityLabel={action.label}
        >
          <ThemedText type="linkPrimary">{action.label}</ThemedText>
        </Pressable>
      ) : null}
    </View>
  );
}

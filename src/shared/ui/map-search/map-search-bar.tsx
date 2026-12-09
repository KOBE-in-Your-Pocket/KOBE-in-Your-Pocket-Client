import { SymbolView } from 'expo-symbols';
import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { styles } from './styles/map-search-bar.styles';

import { Spacing } from '@/shared/config';
import { useTheme } from '@/shared/lib/theme';

export type MapSearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  /** × ボタンの accessibilityLabel。 */
  clearLabel: string;
  testID?: string;
};

/**
 * 地図上部に浮かせる、見た目だけの検索バー（#860）。観光・避難所の両モードで共通利用する。
 * 値・変更時処理・文言は props で受け取り、store には依存しない（各 feature 側がラップして繋ぐ）。
 */
export function MapSearchBar({
  value,
  onChangeText,
  placeholder,
  clearLabel,
  testID,
}: MapSearchBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const handleClear = () => onChangeText('');

  return (
    <View
      testID={testID}
      style={[
        styles.container,
        { top: insets.top + Spacing.three, backgroundColor: theme.backgroundElement },
      ]}
    >
      <TextInput
        style={[styles.input, { color: theme.text }]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        accessibilityLabel={placeholder}
        returnKeyType="search"
      />

      {value.length > 0 && (
        <Pressable
          style={styles.clearButton}
          hitSlop={8}
          onPress={handleClear}
          accessibilityRole="button"
          accessibilityLabel={clearLabel}
        >
          <SymbolView
            tintColor={theme.textSecondary}
            name={{ ios: 'xmark', android: 'close', web: 'close' }}
            size={18}
          />
        </Pressable>
      )}
    </View>
  );
}

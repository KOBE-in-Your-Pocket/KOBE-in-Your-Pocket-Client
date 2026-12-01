import { StyleSheet } from 'react-native';

import { MaxContentWidth, Spacing } from '@/shared/config';

/** 戻るボタンの色（クレジット画面・お気に入り画面のアクセントカラーに合わせる）。 */
export const ACCENT_COLOR = '#C67B4A';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
  header: {
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
    gap: Spacing.two,
  },
  backRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
  },
  backLabel: {
    color: ACCENT_COLOR,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
  },
  pressed: {
    opacity: 0.85,
  },
});

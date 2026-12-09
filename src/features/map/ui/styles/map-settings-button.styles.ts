import { StyleSheet } from 'react-native';

import { Spacing } from '@/shared/config';
import { MAP_FLOATING_BUTTON_SIZE } from '@/shared/ui';

export const styles = StyleSheet.create({
  // 地図右上に浮かせるアイコンボタン。MapModeToggle は右下固定のため重ならない。
  container: {
    position: 'absolute',
    right: Spacing.three,
    zIndex: 1,
  },
  button: {
    width: MAP_FLOATING_BUTTON_SIZE,
    height: MAP_FLOATING_BUTTON_SIZE,
    borderRadius: MAP_FLOATING_BUTTON_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

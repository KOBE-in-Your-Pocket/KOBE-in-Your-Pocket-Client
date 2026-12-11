import { StyleSheet, Text as MockText, type TextStyle } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { MAP_SEARCH_BAR_HEIGHT } from '../styles/map-search-bar.styles';
import { MapSearchEmptyNotice } from '../map-search-empty-notice';

import { Spacing } from '@/shared/config';

import type { ReactNode } from 'react';

jest.mock('@/shared/config', () => ({
  Spacing: { half: 2, one: 4, two: 8, three: 16, four: 24, five: 32, six: 64 },
}));

jest.mock('@/shared/lib/theme', () => ({
  useTheme: () => ({ textSecondary: '#666666', backgroundElement: '#F0F0F3' }),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

jest.mock('../../themed/themed-text', () => ({
  ThemedText: ({ children, style }: { children: ReactNode; style?: TextStyle }) => (
    <MockText style={style}>{children}</MockText>
  ),
}));

describe('MapSearchEmptyNotice', () => {
  it('message を表示する', () => {
    render(<MapSearchEmptyNotice message="見つかりませんでした" />);

    expect(screen.getByText('見つかりませんでした')).toBeTruthy();
  });

  it('topOffset を加えた位置に表示する', () => {
    render(<MapSearchEmptyNotice message="見つかりませんでした" topOffset={10} />);

    const { top } = StyleSheet.flatten(screen.getByTestId('map-search-empty-notice').props.style);
    // insets.top（0）+ Spacing.three + MAP_SEARCH_BAR_HEIGHT + Spacing.two + topOffset
    expect(top).toBe(Spacing.three + MAP_SEARCH_BAR_HEIGHT + Spacing.two + 10);
  });

  it('action を渡さないときはボタンを表示しない（#703）', () => {
    render(<MapSearchEmptyNotice message="見つかりませんでした" />);

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('action を渡すと、文言の下にボタンを表示し押すと呼ばれる（#703）', () => {
    const handlePress = jest.fn();
    render(
      <MapSearchEmptyNotice
        message="見つかりませんでした"
        action={{ label: '一覧を見る', onPress: handlePress }}
      />,
    );

    const button = screen.getByRole('button', { name: '一覧を見る' });
    expect(button).toBeTruthy();

    fireEvent.press(button);
    expect(handlePress).toHaveBeenCalledTimes(1);
  });
});

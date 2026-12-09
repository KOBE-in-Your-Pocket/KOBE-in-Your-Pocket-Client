import { StyleSheet } from 'react-native';

import { fireEvent, render, screen } from '@testing-library/react-native';

import { MAP_FLOATING_BUTTON_SIZE } from '../styles/map-search-bar.styles';
import { MapSearchBar } from '../map-search-bar';

import { Spacing } from '@/shared/config';

jest.mock('expo-symbols', () => ({
  SymbolView: () => null,
}));

jest.mock('@/shared/config', () => ({
  Spacing: { half: 2, one: 4, two: 8, three: 16, four: 24, five: 32, six: 64 },
}));

jest.mock('@/shared/lib/theme', () => ({
  useTheme: () => ({
    text: '#000000',
    textSecondary: '#666666',
    backgroundElement: '#F0F0F3',
  }),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('MapSearchBar', () => {
  it('placeholder を表示する', () => {
    render(
      <MapSearchBar value="" onChangeText={jest.fn()} placeholder="検索" clearLabel="クリア" />,
    );

    expect(screen.getByPlaceholderText('検索')).toBeTruthy();
  });

  it('入力すると onChangeText が呼ばれる', () => {
    const onChangeText = jest.fn();
    render(
      <MapSearchBar value="" onChangeText={onChangeText} placeholder="検索" clearLabel="クリア" />,
    );

    fireEvent.changeText(screen.getByPlaceholderText('検索'), '北野');

    expect(onChangeText).toHaveBeenCalledWith('北野');
  });

  it('value が空のときは × ボタンを表示しない', () => {
    render(
      <MapSearchBar value="" onChangeText={jest.fn()} placeholder="検索" clearLabel="クリア" />,
    );

    expect(screen.queryByLabelText('クリア')).toBeNull();
  });

  it('value があるときは × ボタンを表示する', () => {
    render(
      <MapSearchBar value="北野" onChangeText={jest.fn()} placeholder="検索" clearLabel="クリア" />,
    );

    expect(screen.getByLabelText('クリア')).toBeTruthy();
  });

  it('× ボタンをタップすると onChangeText("") が呼ばれる', () => {
    const onChangeText = jest.fn();
    render(
      <MapSearchBar
        value="北野"
        onChangeText={onChangeText}
        placeholder="検索"
        clearLabel="クリア"
      />,
    );

    fireEvent.press(screen.getByLabelText('クリア'));

    expect(onChangeText).toHaveBeenCalledWith('');
  });

  it('右側にハンバーガーボタン1個分＋間隔の幅を空ける（#860）', () => {
    render(
      <MapSearchBar
        value=""
        onChangeText={jest.fn()}
        placeholder="検索"
        clearLabel="クリア"
        testID="map-search-bar"
      />,
    );

    const { right } = StyleSheet.flatten(screen.getByTestId('map-search-bar').props.style);
    expect(right).toBe(Spacing.three + MAP_FLOATING_BUTTON_SIZE + Spacing.two);
  });
});

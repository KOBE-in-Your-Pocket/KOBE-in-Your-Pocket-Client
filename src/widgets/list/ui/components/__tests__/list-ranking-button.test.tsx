import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { useListModeStore } from '../../../store/use-list-mode-store';
import { ListRankingButton } from '../list-ranking-button';

jest.mock('@/features/tourism', () => ({
  RANKING_BUTTON_SIZE: 40,
  SpotRankingButton: () => {
    const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
    return <Text>spot-ranking-button</Text>;
  },
}));

const SAFE_AREA_TOP = 47;

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: SAFE_AREA_TOP, bottom: 0, left: 0, right: 0 }),
}));

describe('ListRankingButton', () => {
  beforeEach(() => {
    useListModeStore.setState({ listMode: 'tourism' });
  });

  it('観光モードのときはランキング画面への入口を出す', () => {
    render(<ListRankingButton />);

    expect(screen.getByText('spot-ranking-button')).toBeTruthy();
  });

  it('避難所モードのときは何も出さない', () => {
    useListModeStore.setState({ listMode: 'evacuation' });

    render(<ListRankingButton />);

    expect(screen.queryByText('spot-ranking-button')).toBeNull();
  });

  it('ボタンの上端をセーフエリアの内側に収める', () => {
    render(<ListRankingButton />);

    const { top } = StyleSheet.flatten(screen.getByTestId('list-ranking-button').props.style);
    expect(top).toBeGreaterThanOrEqual(SAFE_AREA_TOP);
  });
});

import { render, screen } from '@testing-library/react-native';

import { useListModeStore } from '../../../store/use-list-mode-store';
import { ListRankingButton } from '../list-ranking-button';

jest.mock('@/features/tourism', () => ({
  SpotRankingButton: () => {
    const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
    return <Text>spot-ranking-button</Text>;
  },
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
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
});

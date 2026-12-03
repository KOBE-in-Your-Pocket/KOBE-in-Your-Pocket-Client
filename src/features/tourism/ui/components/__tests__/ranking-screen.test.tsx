import { fireEvent, render, screen } from '@testing-library/react-native';

import { useGenreFilterStore } from '../../../store/use-genre-filter-store';
import { useSpotSortStore } from '../../../store/use-spot-sort-store';
import { RankingScreen } from '../ranking-screen';

const mockBack = jest.fn();
const mockReplace = jest.fn();
const mockCanGoBack = jest.fn(() => true);

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('expo-router', () => ({
  router: {
    back: () => mockBack(),
    replace: (...args: unknown[]) => mockReplace(...args),
    canGoBack: () => mockCanGoBack(),
  },
}));

jest.mock('expo-symbols', () => ({ SymbolView: () => null }));

jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { SafeAreaView: View };
});

// index から読み込むと i18n の初期化まで走るため、使う部品だけ素の View / Text にする。
jest.mock('@/shared/ui', () => {
  const { Text, View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { ThemedText: Text, ThemedView: View };
});

// SpotList 自体の表示内容（カードの中身）は spot-list.test.tsx で確認済みなので、
// ここでは渡している props（タグを出さない・独自の見た目にする）だけ確かめる。
jest.mock('../spot-list', () => ({
  SpotList: ({
    showGenreFilter,
    showHeader,
  }: {
    showGenreFilter: boolean;
    showHeader: boolean;
  }) => {
    const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
    return <Text>{`spot-list:${showGenreFilter}:${showHeader}`}</Text>;
  },
}));

describe('RankingScreen', () => {
  beforeEach(() => {
    mockBack.mockClear();
    mockReplace.mockClear();
    mockCanGoBack.mockReturnValue(true);
    useSpotSortStore.setState({ sortOrder: 'all' });
    useGenreFilterStore.setState({ selectedGenre: 'all' });
  });

  it('タイトルを表示し、ジャンルの絞り込みを出さない観光一覧と同じ見た目で一覧を出す', () => {
    render(<RankingScreen />);

    expect(screen.getByText('tourism.ranking.title')).toBeTruthy();
    expect(screen.getByText('spot-list:false:false')).toBeTruthy();
  });

  it('表示中は並び順をランキングにし、離れたらすべてに戻す', () => {
    const { unmount } = render(<RankingScreen />);

    expect(useSpotSortStore.getState().sortOrder).toBe('ranking');

    unmount();

    expect(useSpotSortStore.getState().sortOrder).toBe('all');
  });

  it('表示中はジャンルの絞り込みをすべてにし、離れたら元のジャンルに戻す（観光一覧で絞り込んだジャンルを引き継がない）', () => {
    useGenreFilterStore.setState({ selectedGenre: 'nature' });

    const { unmount } = render(<RankingScreen />);

    expect(useGenreFilterStore.getState().selectedGenre).toBe('all');

    unmount();

    expect(useGenreFilterStore.getState().selectedGenre).toBe('nature');
  });

  it('戻るボタンを押すと前の画面へ戻る', () => {
    render(<RankingScreen />);

    fireEvent.press(screen.getByLabelText('common.back'));

    expect(mockBack).toHaveBeenCalledTimes(1);
  });

  it('戻り先が無いときは観光タブへ戻す', () => {
    mockCanGoBack.mockReturnValue(false);
    render(<RankingScreen />);

    fireEvent.press(screen.getByLabelText('common.back'));

    expect(mockReplace).toHaveBeenCalledWith('/(tabs)/tourism');
  });
});

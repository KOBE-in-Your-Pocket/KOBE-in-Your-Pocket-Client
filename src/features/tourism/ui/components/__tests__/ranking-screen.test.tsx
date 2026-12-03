import { fireEvent, render, screen } from '@testing-library/react-native';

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
    forcedSortOrder,
    forcedGenre,
  }: {
    showGenreFilter: boolean;
    showHeader: boolean;
    forcedSortOrder?: string;
    forcedGenre?: string;
  }) => {
    const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
    return (
      <Text>{`spot-list:${showGenreFilter}:${showHeader}:${forcedSortOrder}:${forcedGenre}`}</Text>
    );
  },
}));

describe('RankingScreen', () => {
  beforeEach(() => {
    mockBack.mockClear();
    mockReplace.mockClear();
    mockCanGoBack.mockReturnValue(true);
  });

  it('タイトルを表示し、ジャンルの絞り込みチップを出さない観光一覧と同じ見た目で一覧を出す', () => {
    render(<RankingScreen />);

    expect(screen.getByText('tourism.ranking.title')).toBeTruthy();
    expect(screen.getByText(/^spot-list:false:false:/)).toBeTruthy();
  });

  it('観光一覧と共有の並び順・ジャンルのstoreは書き換えず、SpotListにその場だけの上書きをpropsで渡す（#852レビュー対応）', () => {
    render(<RankingScreen />);

    expect(screen.getByText('spot-list:false:false:ranking:all')).toBeTruthy();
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

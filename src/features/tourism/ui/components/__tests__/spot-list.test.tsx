import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { Pressable as MockPressable, Text as MockText } from 'react-native';

import type { Spot } from '../../../domain/spot';
import { useSpotSortStore } from '../../../store/use-spot-sort-store';
import { SpotList } from '../spot-list';

const mockPush = jest.fn();
const mockNavigate = jest.fn();
const mockFavoritePress = jest.fn();
const mockRecordSpotView = jest.fn();
const mockCoords = jest.fn<{ latitude: number; longitude: number } | null, []>(() => null);

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { rank?: number; count?: number }) => {
      if (key === 'tourism.spotList.rankBadge') return `rank:${options?.rank}`;
      return options?.count === undefined ? key : `${key}:${options.count}`;
    },
  }),
}));

jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    navigate: (...args: unknown[]) => mockNavigate(...args),
  },
}));

jest.mock('expo-symbols', () => ({
  SymbolView: () => null,
}));

jest.mock('expo-image', () => ({
  Image: () => null,
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

// index から読み込むと i18n の初期化まで走るため、一覧で使う部品だけ素の View / Text にする。
jest.mock('@/shared/ui', () => {
  const { Text, View } = jest.requireActual<typeof import('react-native')>('react-native');
  return { ThemedText: Text, ThemedView: View };
});

jest.mock('@/shared/lib/theme', () => ({
  useTheme: () => ({ textSecondary: '#666666' }),
}));

jest.mock('@/shared/lib/geo', () => ({
  useCurrentLocation: () => ({ coords: mockCoords() }),
  getDistanceKm: () => 1.2,
  formatDistanceKm: (km: number) => `${km}km`,
}));

// 閲覧の記録そのもの（投げっぱなし・失敗を無視）は use-record-spot-view.test.tsx で確認済み。
jest.mock('../../hooks/use-record-spot-view', () => ({
  useRecordSpotView: () => mockRecordSpotView,
}));

jest.mock('../genre-filter', () => ({
  GenreFilter: () => null,
}));

const spots: Spot[] = [
  {
    id: 'spot-a',
    name: '神戸ポートタワー',
    genre: 'landmark',
    description: '神戸のシンボル',
    address: '神戸市中央区',
    coordinates: { latitude: 34.68, longitude: 135.19 },
    businessHours: '9:00-21:00',
    category: { label: 'Landmark' },
    media: { imageUrl: 'https://example.com/a.jpg' },
    // 閲覧数は spot-b より少ない（ランキングの並び替えテストで使う）。
    viewCount: 1,
  },
  {
    id: 'spot-b',
    name: '布引の滝',
    genre: 'nature',
    description: '日本三大神滝のひとつ',
    address: '神戸市中央区',
    coordinates: { latitude: 34.71, longitude: 135.19 },
    businessHours: '終日',
    category: { label: 'Nature' },
    media: { imageUrl: 'https://example.com/b.jpg' },
    viewCount: 10,
  },
];

// 閲覧数の有無を変えて確かめるため、テストごとに差し替えられるようにする（#845）。
let mockSpots: Spot[] = spots;

const mockUseFilteredSpots = jest.fn((_forcedGenre?: string) => ({
  data: mockSpots,
  isPending: false,
  isError: false,
  refetch: jest.fn(),
}));

jest.mock('../../../application/use-filtered-spots', () => ({
  useFilteredSpots: (forcedGenre?: string) => mockUseFilteredSpots(forcedGenre),
}));

// 押したときの追加・削除や未ログイン時の案内は spot-favorite-button.test.tsx で確認済み。
// ここでは、各行にどのスポットのマークをどの見た目で置いているかだけを確かめる。
jest.mock('../spot-favorite-button', () => ({
  SpotFavoriteButton: ({ spotId, variant }: { spotId: string; variant?: string }) => (
    <MockPressable
      testID={`favorite-${spotId}`}
      accessibilityRole="button"
      onPress={() => mockFavoritePress(spotId)}
    >
      <MockText>{`${spotId}:${variant}`}</MockText>
    </MockPressable>
  ),
}));

describe('SpotList', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockNavigate.mockClear();
    mockFavoritePress.mockClear();
    mockRecordSpotView.mockClear();
    mockUseFilteredSpots.mockClear();
    mockCoords.mockReturnValue(null);
    mockSpots = spots;
    // zustand はモジュール全体で共有されるため、他のテストの選択が残らないようにする。
    useSpotSortStore.setState({ sortOrder: 'all' });
  });

  it('各行に、その行のスポットのお気に入りマークを画像の上の見た目で表示する', () => {
    render(<SpotList />);

    expect(screen.getByText('spot-a:overlay')).toBeTruthy();
    expect(screen.getByText('spot-b:overlay')).toBeTruthy();
  });

  it('お気に入りマークを押すとそのスポットの処理が呼ばれ、画面は移らない', () => {
    render(<SpotList />);

    fireEvent.press(screen.getByTestId('favorite-spot-b'));

    expect(mockFavoritePress).toHaveBeenCalledWith('spot-b');
    expect(mockPush).not.toHaveBeenCalled();
    expect(mockRecordSpotView).not.toHaveBeenCalled();
  });

  it('行・お気に入り・経路を入れ子にせず、それぞれ独立したボタンとして置く', () => {
    // Pressable の中に置いたボタンには VoiceOver・TalkBack で移動できないため。
    render(<SpotList />);

    const row = screen.getByLabelText(/^神戸ポートタワー/);

    expect(within(row).queryByTestId('favorite-spot-a')).toBeNull();
    expect(within(row).queryByLabelText('tourism.spotList.routeButton')).toBeNull();
    // within は行そのものも含めて探すので、見つかるボタンは行だけのはず。
    expect(within(row).queryAllByRole('button')).toEqual([row]);
  });

  it('現在地があるときは、距離のバッジとお気に入りマークの両方を表示する', () => {
    mockCoords.mockReturnValue({ latitude: 34.69, longitude: 135.19 });
    render(<SpotList />);

    expect(screen.getAllByText('1.2km', { includeHiddenElements: true })).toHaveLength(2);
    expect(screen.getByText('spot-a:overlay')).toBeTruthy();
  });

  it('距離のバッジは読み上げでは単独の要素にしない（今までどおり行の一部として扱う）', () => {
    mockCoords.mockReturnValue({ latitude: 34.69, longitude: 135.19 });
    render(<SpotList />);

    expect(screen.queryByText('1.2km')).toBeNull();
  });

  it('行を押すとそのスポットの詳細へ移る', () => {
    render(<SpotList />);

    fireEvent.press(screen.getByLabelText(/^神戸ポートタワー/));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/tourism/[id]',
      params: { id: 'spot-a' },
    });
  });

  it('行を押して詳細へ移るときに、そのスポットの閲覧を 1 回数える（#835）', () => {
    render(<SpotList />);

    fireEvent.press(screen.getByLabelText(/^神戸ポートタワー/));

    expect(mockRecordSpotView).toHaveBeenCalledTimes(1);
    expect(mockRecordSpotView).toHaveBeenCalledWith('spot-a');
  });

  it('表示しただけでは閲覧を数えない', () => {
    render(<SpotList />);

    expect(mockRecordSpotView).not.toHaveBeenCalled();
  });

  it('「経路」を押すとそのスポットを選んだ状態で地図へ移る', () => {
    render(<SpotList />);

    fireEvent.press(screen.getAllByLabelText('tourism.spotList.routeButton')[0]);

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith({
      pathname: '/map',
      params: { spotId: 'spot-a', requestedAt: expect.any(String) },
    });
    // 詳細へは移らないので閲覧は数えない。
    expect(mockRecordSpotView).not.toHaveBeenCalled();
  });

  it('並びが「ランキング」のときは、絞り込み済みの一覧（useFilteredSpots の結果）でも閲覧数の多い順になる（#843）', () => {
    useSpotSortStore.setState({ sortOrder: 'ranking' });

    render(<SpotList />);

    const rows = screen.getAllByRole('button', { name: /神戸ポートタワー|布引の滝/ });
    // spot-b（viewCount: 10）が 1 位、spot-a（viewCount: 1）が 2 位になる。
    expect(rows.map((row) => row.props.accessibilityLabel)).toEqual([
      'rank:1 布引の滝 tourism.spot.viewCount:10',
      'rank:2 神戸ポートタワー tourism.spot.viewCount:1',
    ]);
  });

  it('並びが「ランキング」のときは、各行に並び順どおりの順位バッジを表示する（#844）', () => {
    useSpotSortStore.setState({ sortOrder: 'ranking' });

    render(<SpotList />);

    // spot-b（viewCount: 10）が 1 位、spot-a（viewCount: 1）が 2 位。
    expect(screen.getByText('rank:1', { includeHiddenElements: true })).toBeTruthy();
    expect(screen.getByText('rank:2', { includeHiddenElements: true })).toBeTruthy();
  });

  it('並びが「すべて」のときは順位バッジを表示しない', () => {
    render(<SpotList />);

    expect(screen.queryByText(/^rank:/, { includeHiddenElements: true })).toBeNull();
  });

  it('forcedSortOrder を渡すと、useSpotSortStore の値ではなくそれを使って並べ替える（#852レビュー対応）', () => {
    useSpotSortStore.setState({ sortOrder: 'all' });

    render(<SpotList forcedSortOrder="ranking" />);

    // store は 'all' のままでも、ランキング順（閲覧数の多い spot-b が 1 位）で表示される。
    expect(screen.getByText('rank:1', { includeHiddenElements: true })).toBeTruthy();
  });

  it('forcedGenre を渡すと、useGenreFilterStore を書き換えずに useFilteredSpots へそのジャンルを渡す（#852レビュー対応）', () => {
    render(<SpotList forcedGenre="nature" />);

    expect(mockUseFilteredSpots).toHaveBeenCalledWith('nature');
  });

  describe('閲覧数（#845）', () => {
    it('閲覧数が取れたスポットのカードには「閲覧数 ○回」を表示する', () => {
      mockSpots = [
        { ...spots[0], viewCount: 12 },
        { ...spots[1], viewCount: undefined },
      ];
      render(<SpotList />);

      expect(screen.getAllByTestId('spot-view-count')).toHaveLength(1);
      expect(screen.getByText('tourism.spot.viewCount:12')).toBeTruthy();
    });

    it('行の読み上げラベルにも閲覧数を含める（ラベルが子の文字の読み上げを置き換えるため）', () => {
      mockSpots = [
        { ...spots[0], viewCount: 12 },
        { ...spots[1], viewCount: 0 },
      ];
      render(<SpotList />);

      expect(screen.getByLabelText('神戸ポートタワー tourism.spot.viewCount:12')).toBeTruthy();
      // 0 回も取れた値なので読み上げる。
      expect(screen.getByLabelText('布引の滝 tourism.spot.viewCount:0')).toBeTruthy();
    });

    it('閲覧がまだ無い（0 回）ときも、取れた値なので表示する', () => {
      mockSpots = [{ ...spots[0], viewCount: 0 }];
      render(<SpotList />);

      expect(screen.getByText('tourism.spot.viewCount:0')).toBeTruthy();
    });

    it('閲覧数が取れていないとき（一覧が閲覧数を返す前など）は何も表示しない', () => {
      mockSpots = spots.map((spot) => ({ ...spot, viewCount: undefined }));
      render(<SpotList />);

      expect(screen.queryByTestId('spot-view-count')).toBeNull();
      // 読み上げラベルも名前だけにする。
      expect(screen.getByLabelText('神戸ポートタワー')).toBeTruthy();
    });
  });
});

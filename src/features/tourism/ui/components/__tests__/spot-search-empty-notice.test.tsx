import { render, screen } from '@testing-library/react-native';
import { Text as MockText } from 'react-native';

import { useSpotSearchStore } from '../../../store/use-spot-search-store';
import { SpotSearchEmptyNotice } from '../spot-search-empty-notice';

const mockUseSpots = jest.fn();

jest.mock('../../../application/use-spots', () => ({
  useSpots: () => mockUseSpots(),
}));

jest.mock('react-i18next', () => {
  const translations: Record<string, string> = {
    'map.search.noResults': '見つかりませんでした',
  };
  return {
    useTranslation: () => ({ t: (key: string) => translations[key] ?? key }),
  };
});

jest.mock('@/shared/ui', () => ({
  // 表示条件（0件案内を出すかどうか）だけを検証する。見た目は MapSearchEmptyNotice 自身のテストで検証済み。
  MapSearchEmptyNotice: ({ message }: { message: string }) => <MockText>{message}</MockText>,
}));

const mockSpots = [
  { id: 'spot-1', name: 'スポットA', coordinates: { latitude: 34.7, longitude: 135.2 } },
];

describe('SpotSearchEmptyNotice', () => {
  beforeEach(() => {
    useSpotSearchStore.setState({ keyword: '' });
    mockUseSpots.mockReturnValue({ data: mockSpots, isPending: false, isError: false });
  });

  it('キーワードが空のときは表示しない', () => {
    render(<SpotSearchEmptyNotice />);

    expect(screen.queryByText('見つかりませんでした')).toBeNull();
  });

  it('キーワードに一致するスポットがあるときは表示しない', () => {
    useSpotSearchStore.setState({ keyword: 'スポットA' });
    render(<SpotSearchEmptyNotice />);

    expect(screen.queryByText('見つかりませんでした')).toBeNull();
  });

  it('キーワードに一致するスポットが無いときは案内を表示する', () => {
    useSpotSearchStore.setState({ keyword: '北野' });
    render(<SpotSearchEmptyNotice />);

    expect(screen.getByText('見つかりませんでした')).toBeTruthy();
  });

  it('読み込み中（isPending）は0件でも案内を表示しない', () => {
    mockUseSpots.mockReturnValue({ data: undefined, isPending: true });
    useSpotSearchStore.setState({ keyword: '北野' });
    render(<SpotSearchEmptyNotice />);

    expect(screen.queryByText('見つかりませんでした')).toBeNull();
  });

  it('取得に失敗した（isError）ときは0件でも案内を表示しない', () => {
    mockUseSpots.mockReturnValue({ data: undefined, isPending: false, isError: true });
    useSpotSearchStore.setState({ keyword: '北野' });
    render(<SpotSearchEmptyNotice />);

    expect(screen.queryByText('見つかりませんでした')).toBeNull();
  });
});

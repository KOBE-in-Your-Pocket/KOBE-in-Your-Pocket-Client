import { render, screen } from '@testing-library/react-native';
import { Text as MockText } from 'react-native';

import { useShelterSearchStore } from '../../../store/use-shelter-search-store';
import { ShelterSearchEmptyNotice } from '../shelter-search-empty-notice';

jest.mock('react-i18next', () => {
  const translations: Record<string, string> = {
    'map.search.shelterNoResults': '避難所が見つかりませんでした',
  };
  return {
    useTranslation: () => ({ t: (key: string) => translations[key] ?? key }),
  };
});

// 見た目（位置・スタイル）は MapSearchEmptyNotice 自身のテストで検証済みのため、ここでは表示条件だけ見る。
jest.mock('@/shared/ui', () => ({
  MapSearchEmptyNotice: ({ message }: { message: string }) => <MockText>{message}</MockText>,
}));

describe('ShelterSearchEmptyNotice', () => {
  beforeEach(() => {
    useShelterSearchStore.setState({ keyword: '' });
  });

  it('キーワードが空のときは表示しない', () => {
    render(<ShelterSearchEmptyNotice resultCount={0} isPending={false} isError={false} />);

    expect(screen.queryByText('避難所が見つかりませんでした')).toBeNull();
  });

  it('件数が1件以上あるときは表示しない', () => {
    useShelterSearchStore.setState({ keyword: '北野' });
    render(<ShelterSearchEmptyNotice resultCount={1} isPending={false} isError={false} />);

    expect(screen.queryByText('避難所が見つかりませんでした')).toBeNull();
  });

  it('キーワードがあり0件のときは案内を表示する', () => {
    useShelterSearchStore.setState({ keyword: '北野' });
    render(<ShelterSearchEmptyNotice resultCount={0} isPending={false} isError={false} />);

    expect(screen.getByText('避難所が見つかりませんでした')).toBeTruthy();
  });

  it('読み込み中（isPending）は0件でも表示しない', () => {
    useShelterSearchStore.setState({ keyword: '北野' });
    render(<ShelterSearchEmptyNotice resultCount={0} isPending={true} isError={false} />);

    expect(screen.queryByText('避難所が見つかりませんでした')).toBeNull();
  });

  it('取得に失敗した（isError）ときは0件でも表示しない', () => {
    useShelterSearchStore.setState({ keyword: '北野' });
    render(<ShelterSearchEmptyNotice resultCount={0} isPending={false} isError={true} />);

    expect(screen.queryByText('避難所が見つかりませんでした')).toBeNull();
  });
});

import { render, screen } from '@testing-library/react-native';
import { Text as MockText } from 'react-native';

import { ShelterRadiusEmptyNotice } from '../shelter-radius-empty-notice';

jest.mock('react-i18next', () => {
  const translations: Record<string, string> = {
    'map.search.shelterNoneWithinRadius': '{{radiusKm}}km圏内に避難所がありません',
  };
  return {
    useTranslation: () => ({
      t: (key: string, options?: { radiusKm: number }) =>
        (translations[key] ?? key).replace('{{radiusKm}}', String(options?.radiusKm)),
    }),
  };
});

jest.mock('@/shared/ui', () => ({
  MapSearchEmptyNotice: ({ message }: { message: string }) => <MockText>{message}</MockText>,
}));

describe('ShelterRadiusEmptyNotice', () => {
  it('選択中の半径を埋め込んだ案内を表示する', () => {
    render(<ShelterRadiusEmptyNotice radiusKm={1} />);

    expect(screen.getByText('1km圏内に避難所がありません')).toBeTruthy();
  });

  it('半径が変わると文言も変わる', () => {
    render(<ShelterRadiusEmptyNotice radiusKm={5} />);

    expect(screen.getByText('5km圏内に避難所がありません')).toBeTruthy();
  });
});

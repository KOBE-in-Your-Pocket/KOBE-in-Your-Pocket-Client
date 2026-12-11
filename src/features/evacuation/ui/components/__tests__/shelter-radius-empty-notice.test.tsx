import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text as MockText } from 'react-native';

import { ShelterRadiusEmptyNotice } from '../shelter-radius-empty-notice';

jest.mock('react-i18next', () => {
  const translations: Record<string, string> = {
    'map.search.shelterNoneWithinRadius': '{{radiusKm}}km圏内に避難所がありません',
    'map.search.showNearestShelters': '近い順に避難所を見る',
  };
  return {
    useTranslation: () => ({
      t: (key: string, options?: { radiusKm: number }) =>
        (translations[key] ?? key).replace('{{radiusKm}}', String(options?.radiusKm)),
    }),
  };
});

// 見た目・action の配線（label/onPress）は MapSearchEmptyNotice 自身のテストで検証済みのため、
// ここでは message・action に渡された値だけを可視化するスタブにする。
jest.mock('@/shared/ui', () => ({
  MapSearchEmptyNotice: ({
    message,
    action,
  }: {
    message: string;
    action?: { label: string; onPress: () => void };
  }) => (
    <>
      <MockText>{message}</MockText>
      {action ? <MockText onPress={action.onPress}>{action.label}</MockText> : null}
    </>
  ),
}));

describe('ShelterRadiusEmptyNotice', () => {
  it('選択中の半径を埋め込んだ案内を表示する', () => {
    render(<ShelterRadiusEmptyNotice radiusKm={1} onPressShowList={jest.fn()} />);

    expect(screen.getByText('1km圏内に避難所がありません')).toBeTruthy();
  });

  it('半径が変わると文言も変わる', () => {
    render(<ShelterRadiusEmptyNotice radiusKm={5} onPressShowList={jest.fn()} />);

    expect(screen.getByText('5km圏内に避難所がありません')).toBeTruthy();
  });

  it('近い順の一覧へ移動するボタンを表示し、押すと onPressShowList を呼ぶ（#703）', () => {
    const handlePress = jest.fn();
    render(<ShelterRadiusEmptyNotice radiusKm={1} onPressShowList={handlePress} />);

    const button = screen.getByText('近い順に避難所を見る');
    expect(button).toBeTruthy();

    fireEvent.press(button);
    expect(handlePress).toHaveBeenCalledTimes(1);
  });
});

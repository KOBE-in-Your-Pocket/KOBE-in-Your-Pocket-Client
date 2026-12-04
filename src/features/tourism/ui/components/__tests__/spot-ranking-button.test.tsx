import { fireEvent, render, screen } from '@testing-library/react-native';

import { SpotRankingButton } from '../spot-ranking-button';

const mockPush = jest.fn();

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
  },
}));

jest.mock('expo-symbols', () => ({ SymbolView: () => null }));

describe('SpotRankingButton', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('押すとランキング画面へ移る', () => {
    render(<SpotRankingButton />);

    fireEvent.press(screen.getByRole('button'));

    expect(mockPush).toHaveBeenCalledWith('/tourism/ranking');
  });
});

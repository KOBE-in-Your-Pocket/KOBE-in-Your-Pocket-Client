import { render, screen } from '@testing-library/react-native';
import { Text as MockText } from 'react-native';

import { useListModeStore } from '../../../store/use-list-mode-store';

import { ListSortToggle } from '../list-sort-toggle';

jest.mock('@/features/tourism', () => ({
  SpotSortToggle: () => <MockText testID="spot-sort-toggle">SpotSortToggle</MockText>,
}));

describe('ListSortToggle', () => {
  beforeEach(() => {
    useListModeStore.setState({ listMode: 'tourism' });
  });

  it('tourism モードのとき SpotSortToggle を表示する', () => {
    render(<ListSortToggle />);

    expect(screen.getByTestId('spot-sort-toggle')).toBeTruthy();
  });

  it('evacuation モードのときは何も表示しない', () => {
    useListModeStore.setState({ listMode: 'evacuation' });

    render(<ListSortToggle />);

    expect(screen.queryByTestId('spot-sort-toggle')).toBeNull();
  });
});

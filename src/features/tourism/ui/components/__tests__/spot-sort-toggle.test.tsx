import { fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable as MockPressable, Text as MockThemedText, View as MockView } from 'react-native';

import { useSpotSortStore } from '../../../store/use-spot-sort-store';
import { SpotSortToggle } from '../spot-sort-toggle';

jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const labels: Record<string, string> = {
        'tourism.spotList.sort.all': 'すべて',
        'tourism.spotList.sort.ranking': 'ランキング',
      };
      return labels[key] ?? key;
    },
  }),
}));

jest.mock('@/shared/ui', () => ({
  SegmentedControl: ({
    segments,
    value,
    onChange,
  }: {
    segments: { value: string; label: string }[];
    value: string;
    onChange: (v: string) => void;
  }) => (
    <MockView accessibilityRole="tablist">
      {segments.map((seg) => (
        <MockPressable
          key={seg.value}
          onPress={() => onChange(seg.value)}
          accessibilityRole="tab"
          accessibilityState={{ selected: value === seg.value }}
        >
          <MockThemedText>{seg.label}</MockThemedText>
        </MockPressable>
      ))}
    </MockView>
  ),
}));

describe('SpotSortToggle', () => {
  beforeEach(() => {
    useSpotSortStore.setState({ sortOrder: 'all' });
  });

  it('「すべて」「ランキング」のラベルを表示する', () => {
    render(<SpotSortToggle />);

    expect(screen.getByText('すべて')).toBeTruthy();
    expect(screen.getByText('ランキング')).toBeTruthy();
  });

  it('初期表示では「すべて」が選ばれている', () => {
    render(<SpotSortToggle />);

    expect(screen.getByRole('tab', { name: 'すべて', selected: true })).toBeTruthy();
  });

  it('「ランキング」をタップすると sortOrder が ranking になる', () => {
    render(<SpotSortToggle />);

    fireEvent.press(screen.getByText('ランキング'));

    expect(useSpotSortStore.getState().sortOrder).toBe('ranking');
  });

  it('「すべて」をタップすると sortOrder が all になる', () => {
    useSpotSortStore.setState({ sortOrder: 'ranking' });

    render(<SpotSortToggle />);

    fireEvent.press(screen.getByText('すべて'));

    expect(useSpotSortStore.getState().sortOrder).toBe('all');
  });
});

import { useShelterSearchStore } from '../use-shelter-search-store';

describe('useShelterSearchStore', () => {
  beforeEach(() => {
    useShelterSearchStore.setState({ keyword: '' });
  });

  it('初期値は空文字', () => {
    expect(useShelterSearchStore.getState().keyword).toBe('');
  });

  it('setKeyword で更新される', () => {
    useShelterSearchStore.getState().setKeyword('北野');

    expect(useShelterSearchStore.getState().keyword).toBe('北野');
  });
});

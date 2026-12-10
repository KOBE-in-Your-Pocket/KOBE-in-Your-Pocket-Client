import { shouldShowRadiusEmptyNotice } from '../should-show-radius-empty-notice';

const baseParams = {
  coords: { latitude: 34.69, longitude: 135.19 },
  totalShelterCount: 2,
  withinRadiusCount: 0,
  isPending: false,
  isError: false,
  hasSelectedShelter: false,
};

describe('shouldShowRadiusEmptyNotice', () => {
  it('現在地あり・データあり・半径内0件・選択中の避難所も無いときは true', () => {
    expect(shouldShowRadiusEmptyNotice(baseParams)).toBe(true);
  });

  it('半径内に1件以上あるときは false', () => {
    expect(shouldShowRadiusEmptyNotice({ ...baseParams, withinRadiusCount: 1 })).toBe(false);
  });

  it('現在地が無いときは false（#604 で全件表示になるため）', () => {
    expect(shouldShowRadiusEmptyNotice({ ...baseParams, coords: null })).toBe(false);
  });

  it('データ自体が0件（未シード等）のときは false', () => {
    expect(shouldShowRadiusEmptyNotice({ ...baseParams, totalShelterCount: 0 })).toBe(false);
  });

  it('読み込み中のときは false', () => {
    expect(shouldShowRadiusEmptyNotice({ ...baseParams, isPending: true })).toBe(false);
  });

  it('取得エラーのときは false', () => {
    expect(shouldShowRadiusEmptyNotice({ ...baseParams, isError: true })).toBe(false);
  });

  it('住所タップ等で圏外の避難所が選択・表示中のときは false（矛盾した表示を避ける）', () => {
    expect(shouldShowRadiusEmptyNotice({ ...baseParams, hasSelectedShelter: true })).toBe(false);
  });
});

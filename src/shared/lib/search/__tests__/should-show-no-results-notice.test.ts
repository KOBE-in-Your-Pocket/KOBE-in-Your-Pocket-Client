import { shouldShowNoResultsNotice } from '../should-show-no-results-notice';

describe('shouldShowNoResultsNotice', () => {
  it('キーワードが空のときは出さない', () => {
    expect(shouldShowNoResultsNotice('', 0, false, false)).toBe(false);
  });

  it('空白のみのキーワードも空として扱う', () => {
    expect(shouldShowNoResultsNotice('   ', 0, false, false)).toBe(false);
  });

  it('結果が1件以上あるときは出さない', () => {
    expect(shouldShowNoResultsNotice('キーワード', 1, false, false)).toBe(false);
  });

  it('読み込み中は0件でも出さない', () => {
    expect(shouldShowNoResultsNotice('キーワード', 0, true, false)).toBe(false);
  });

  it('取得エラー時は0件でも出さない', () => {
    expect(shouldShowNoResultsNotice('キーワード', 0, false, true)).toBe(false);
  });

  it('キーワードがあり、0件、読み込み中でもエラーでもないときは出す', () => {
    expect(shouldShowNoResultsNotice('キーワード', 0, false, false)).toBe(true);
  });
});

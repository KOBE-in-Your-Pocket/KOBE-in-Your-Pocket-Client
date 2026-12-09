import { normalizeForSearch } from '../normalize-for-search';

describe('normalizeForSearch', () => {
  it('全角英数を半角に正準化する', () => {
    expect(normalizeForSearch('ＲＯＫＫＯ')).toBe('rokko');
  });

  it('半角カタカナを全角に正準化する', () => {
    expect(normalizeForSearch('ｺｳﾍﾞ')).toBe('コウベ');
  });

  it('大文字を小文字にする', () => {
    expect(normalizeForSearch('Mount Rokko')).toBe('mount rokko');
  });

  it('前後の空白を取り除く', () => {
    expect(normalizeForSearch('  南京町  ')).toBe('南京町');
  });

  it('前後の全角スペースも取り除く', () => {
    expect(normalizeForSearch('　南京町　')).toBe('南京町');
  });

  it('空文字はそのまま空文字を返す', () => {
    expect(normalizeForSearch('')).toBe('');
  });
});

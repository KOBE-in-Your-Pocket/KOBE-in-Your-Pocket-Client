import { normalizeAppleDisplayName } from '../apple-display-name';
import { MAX_DISPLAY_NAME_LENGTH } from '../display-name';
import { isValidDisplayName, normalizeProfileEdits } from '../profile-edits';

describe('isValidDisplayName', () => {
  it('空文字・空白のみは不正', () => {
    expect(isValidDisplayName('')).toBe(false);
    expect(isValidDisplayName('   ')).toBe(false);
  });

  it('trim 後 1〜最大文字数なら有効', () => {
    expect(isValidDisplayName('a')).toBe(true);
    expect(isValidDisplayName('  Google 太郎  ')).toBe(true);
    expect(isValidDisplayName('あ'.repeat(MAX_DISPLAY_NAME_LENGTH))).toBe(true);
  });

  it('最大文字数を超えると不正', () => {
    expect(isValidDisplayName('あ'.repeat(MAX_DISPLAY_NAME_LENGTH + 1))).toBe(false);
  });

  it('サロゲートペア（絵文字）は backend と同じく 2 と数える', () => {
    expect(isValidDisplayName('👍'.repeat(MAX_DISPLAY_NAME_LENGTH / 2))).toBe(true);
    expect(isValidDisplayName(`${'👍'.repeat(MAX_DISPLAY_NAME_LENGTH / 2)}a`)).toBe(false);
  });

  it('前後の空白は数えない', () => {
    expect(isValidDisplayName(`  ${'あ'.repeat(MAX_DISPLAY_NAME_LENGTH)}  `)).toBe(true);
  });

  it('Apple の名前を切り詰めた結果は、そのまま有効な表示名になる', () => {
    const long = `${'x'.repeat(MAX_DISPLAY_NAME_LENGTH - 1)}😀${'y'.repeat(20)}`;
    expect(isValidDisplayName(normalizeAppleDisplayName(long) ?? '')).toBe(true);
  });
});

describe('normalizeProfileEdits', () => {
  it('表示名を trim して返す', () => {
    expect(
      normalizeProfileEdits({ name: '  新しい名前  ', iconUrl: 'https://example.com/a.png' }),
    ).toEqual({ name: '新しい名前', iconUrl: 'https://example.com/a.png' });
  });

  it('表示名が不正な場合は null を返す', () => {
    expect(normalizeProfileEdits({ name: '   ', iconUrl: '' })).toBeNull();
  });

  it('newIconUri をそのまま通す', () => {
    expect(
      normalizeProfileEdits({ name: '名前', iconUrl: '', newIconUri: 'file:///tmp/icon.jpg' }),
    ).toEqual({ name: '名前', iconUrl: '', newIconUri: 'file:///tmp/icon.jpg' });
  });
});

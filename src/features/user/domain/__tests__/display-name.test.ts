import {
  countDisplayNameLength,
  MAX_DISPLAY_NAME_LENGTH,
  truncateDisplayName,
} from '../display-name';

describe('MAX_DISPLAY_NAME_LENGTH', () => {
  it('backend の User.MAX_NAME_LENGTH と同じ 100', () => {
    expect(MAX_DISPLAY_NAME_LENGTH).toBe(100);
  });
});

describe('countDisplayNameLength', () => {
  it('ASCII・日本語は 1 文字を 1 と数える', () => {
    expect(countDisplayNameLength('abc')).toBe(3);
    expect(countDisplayNameLength('山田 太郎')).toBe(5);
  });

  it('絵文字（サロゲートペア）は backend と同じく 2 と数える', () => {
    expect(countDisplayNameLength('😀')).toBe(2);
    expect(countDisplayNameLength('太郎👍')).toBe(4);
  });

  it('結合文字を含む絵文字は UTF-16 の単位数で数える', () => {
    // 👨‍👩‍👧 = 👨 + ZWJ + 👩 + ZWJ + 👧 → 2 + 1 + 2 + 1 + 2
    expect(countDisplayNameLength('👨‍👩‍👧')).toBe(8);
  });
});

describe('truncateDisplayName', () => {
  it('上限以内ならそのまま返す', () => {
    const name = 'あ'.repeat(MAX_DISPLAY_NAME_LENGTH);
    expect(truncateDisplayName(name)).toBe(name);
  });

  it('上限を超える分は切り詰める', () => {
    expect(truncateDisplayName('x'.repeat(MAX_DISPLAY_NAME_LENGTH + 10))).toBe(
      'x'.repeat(MAX_DISPLAY_NAME_LENGTH),
    );
  });

  it('サロゲートペアの途中では切らず、その文字ごと落とす', () => {
    // 99 単位 + 絵文字（2 単位）→ 101 単位
    const result = truncateDisplayName(`${'x'.repeat(MAX_DISPLAY_NAME_LENGTH - 1)}😀`);
    expect(result).toBe('x'.repeat(MAX_DISPLAY_NAME_LENGTH - 1));
  });

  it('絵文字だけの名前でも上限以内に収まる', () => {
    const result = truncateDisplayName('😀'.repeat(MAX_DISPLAY_NAME_LENGTH));
    expect(result).toBe('😀'.repeat(MAX_DISPLAY_NAME_LENGTH / 2));
    expect(countDisplayNameLength(result)).toBeLessThanOrEqual(MAX_DISPLAY_NAME_LENGTH);
  });
});

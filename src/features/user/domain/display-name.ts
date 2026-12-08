/**
 * 表示名の文字数ルール（#691）。アプリ内で表示名の長さを扱う処理はすべてここを使う。
 *
 * backend に合わせて次のように決めた。
 * - 上限は 100（backend の `User.MAX_NAME_LENGTH` / `PublicUser.MAX_NAME_LENGTH`）。
 *   超えると `PATCH /api/v1/users/me` などは 400 になる。
 * - 数え方は UTF-16 単位。backend（Kotlin）の検証が `String.length`、つまり UTF-16 単位のため。
 *   絵文字などサロゲートペアは 2 と数える。DB の CHECK（`char_length(name) <= 100`）は
 *   コードポイント単位でこれより緩いので、Kotlin 側の検証に合わせれば DB でも弾かれない。
 * - React Native の `TextInput` の `maxLength` も UTF-16 単位なので、入力欄の制限とも一致する。
 * - 前後の空白は数える前に除く（保存時に trim してから送るため）。
 */
export const MAX_DISPLAY_NAME_LENGTH = 100;

/** 表示名の文字数を backend と同じ数え方（UTF-16 単位）で数える。 */
export function countDisplayNameLength(name: string): number {
  return name.length;
}

/**
 * 表示名を上限に収まるよう切り詰める。
 * サロゲートペアの途中で切れる場合は、その文字ごと落とす（壊れた文字を送らないため）。
 */
export function truncateDisplayName(name: string): string {
  if (countDisplayNameLength(name) <= MAX_DISPLAY_NAME_LENGTH) {
    return name;
  }

  const truncated = name.slice(0, MAX_DISPLAY_NAME_LENGTH);
  const lastCode = truncated.charCodeAt(truncated.length - 1);
  const endsWithHighSurrogate = lastCode >= 0xd800 && lastCode <= 0xdbff;
  return endsWithHighSurrogate ? truncated.slice(0, -1) : truncated;
}

import { countDisplayNameLength, MAX_DISPLAY_NAME_LENGTH } from './display-name';
import type { PublicUser } from './public-user';

/** アカウント編集画面で編集できる項目。 */
export type ProfileEdits = Pick<PublicUser, 'name' | 'iconUrl'> & {
  /** フォトライブラリで新しく選んだ画像のローカル URI。アップロード待ち。未変更なら undefined。 */
  newIconUri?: string;
};

/**
 * `PATCH /api/v1/users/me` に送る部分更新。省略したフィールドは変更されない。
 * `name` は常に送る。`iconUrl` は空文字（未設定に戻す）のみ送れる。画像の差し替えは別 API。
 */
export type ProfileUpdateRequest = {
  name: string;
  iconUrl?: '';
};

/**
 * 表示名として保存できるか（前後空白を除いて 1〜{@link MAX_DISPLAY_NAME_LENGTH} 文字）。
 * 上限と数え方は display-name.ts のルールに従う。
 */
export function isValidDisplayName(name: string): boolean {
  const length = countDisplayNameLength(name.trim());
  return length > 0 && length <= MAX_DISPLAY_NAME_LENGTH;
}

/** 編集内容を保存可能な形（表示名 trim 済み）に正規化する。不正な場合は null。 */
export function normalizeProfileEdits(edits: ProfileEdits): ProfileEdits | null {
  if (!isValidDisplayName(edits.name)) {
    return null;
  }

  return { name: edits.name.trim(), iconUrl: edits.iconUrl, newIconUri: edits.newIconUri };
}

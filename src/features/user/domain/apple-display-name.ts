import { truncateDisplayName } from './display-name';

/**
 * Apple から受け取った表示名を backend へ送れる形に整える。
 * 前後の空白を除き、空なら null、上限を超える分は切り詰める。
 * 上限と数え方は display-name.ts のルールに従う。
 */
export function normalizeAppleDisplayName(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim() ?? '';
  if (!trimmed) {
    return null;
  }
  return truncateDisplayName(trimmed).trim() || null;
}

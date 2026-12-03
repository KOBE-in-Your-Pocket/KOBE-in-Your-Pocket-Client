import { Spacing } from '@/shared/config';

/**
 * 一覧画面ヘッダーの、SafeArea 上端から絞り込みチップ行までの余白。
 * ホーム画面のタイトル位置（SafeArea + padding 24 + marginTop 4）と揃える。
 * 右上のランキングボタンをチップ行のすぐ上に収めるのにも使う（#844）。
 */
export const LIST_HEADER_TOP_PADDING = Spacing.four + Spacing.one;

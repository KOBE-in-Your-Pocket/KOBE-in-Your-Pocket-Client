import { RANKING_BUTTON_SIZE } from '@/features/tourism';
import { Spacing } from '@/shared/config';

/** ホーム画面のタイトル位置（SafeArea + padding 24 + marginTop 4）に合わせた余白。 */
const HOME_TITLE_TOP_PADDING = Spacing.four + Spacing.one;

/**
 * 一覧画面ヘッダーの、SafeArea 上端から絞り込みチップ行までの余白。
 * 右上のランキングボタン（#844）をセーフエリアの内側、チップ行のすぐ上に収めるため、
 * ボタンの高さより狭くはしない。
 */
export const LIST_HEADER_TOP_PADDING = Math.max(HOME_TITLE_TOP_PADDING, RANKING_BUTTON_SIZE);

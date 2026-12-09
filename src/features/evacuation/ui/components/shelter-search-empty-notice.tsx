import { useTranslation } from 'react-i18next';

import { useShelterSearchStore } from '../../store/use-shelter-search-store';

import { shouldShowNoResultsNotice } from '@/shared/lib/search';
import { MapSearchEmptyNotice } from '@/shared/ui';

export type ShelterSearchEmptyNoticeProps = {
  /**
   * 検索キーワードに一致する避難所の件数。半径内（#594、#676）とキーワード（#862）の
   * 両方の絞り込みを適用した後の件数を呼び出し側（map-screen）から渡す。
   */
  resultCount: number;
  isPending: boolean;
  isError: boolean;
  /** 検索バー直下から、さらに下げる量（検索バーとの間に別の要素を挟むとき用）。 */
  topOffset?: number;
};

/**
 * 検索キーワードに一致する避難所が0件のとき、検索バー直下に案内を表示する（#863）。
 * 半径・キーワードの両方で絞り込んだ件数は map-screen 側で既に計算済みのため、
 * ここでは再計算せず props で受け取る（SpotSearchEmptyNotice と異なり、自前では取得しない）。
 */
export function ShelterSearchEmptyNotice({
  resultCount,
  isPending,
  isError,
  topOffset = 0,
}: ShelterSearchEmptyNoticeProps) {
  const { t } = useTranslation();
  const keyword = useShelterSearchStore((state) => state.keyword);

  if (!shouldShowNoResultsNotice(keyword, resultCount, isPending, isError)) return null;

  return <MapSearchEmptyNotice message={t('map.search.shelterNoResults')} topOffset={topOffset} />;
}

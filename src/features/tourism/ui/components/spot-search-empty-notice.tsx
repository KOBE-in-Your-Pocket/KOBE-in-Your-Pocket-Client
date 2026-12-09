import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { filterSpotsByKeyword } from '../../application/use-filtered-spots';
import { useSpots } from '../../application/use-spots';
import { useSpotSearchStore } from '../../store/use-spot-search-store';

import { shouldShowNoResultsNotice } from '@/shared/lib/search';
import { MapSearchEmptyNotice } from '@/shared/ui';

export type SpotSearchEmptyNoticeProps = {
  /** 検索バー直下から、さらに下げる量（検索バーとの間に別の要素を挟むとき用）。 */
  topOffset?: number;
};

/**
 * 検索キーワードに一致するスポットが0件のとき、検索バー直下に案内を表示する（#788）。
 */
export function SpotSearchEmptyNotice({ topOffset = 0 }: SpotSearchEmptyNoticeProps) {
  const { t } = useTranslation();
  const keyword = useSpotSearchStore((state) => state.keyword);
  const { data: spots, isPending, isError } = useSpots();

  // キーワードが空のときは filterSpotsByKeyword を呼ばずに済ませる（どうせ0件案内は出さないため）。
  const resultCount = useMemo(
    () => (keyword.trim() === '' ? 0 : filterSpotsByKeyword(spots ?? [], keyword).length),
    [spots, keyword],
  );

  if (!shouldShowNoResultsNotice(keyword, resultCount, isPending, isError)) return null;

  return <MapSearchEmptyNotice message={t('map.search.noResults')} topOffset={topOffset} />;
}

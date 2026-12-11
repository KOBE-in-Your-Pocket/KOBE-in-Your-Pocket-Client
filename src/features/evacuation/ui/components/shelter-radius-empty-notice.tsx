import { useTranslation } from 'react-i18next';

import { MapSearchEmptyNotice } from '@/shared/ui';

export type ShelterRadiusEmptyNoticeProps = {
  /** 案内に表示する半径（km）。選択中の `selectedRadiusKm` を呼び出し側（map-screen）から渡す。 */
  radiusKm: number;
  /** 検索バー直下から、さらに下げる量（検索バーとの間に別の要素を挟むとき用）。 */
  topOffset?: number;
};

/**
 * 現在地から選択中の半径内に避難所が1件も無いとき、検索バー直下に案内を出す（#702）。
 * キーワード0件案内（#863）とは判定条件が異なり同時に出す意味も無いため、
 * どちらを出すかは map-screen 側で排他的に判定する。
 */
export function ShelterRadiusEmptyNotice({
  radiusKm,
  topOffset = 0,
}: ShelterRadiusEmptyNoticeProps) {
  const { t } = useTranslation();

  return (
    <MapSearchEmptyNotice
      message={t('map.search.shelterNoneWithinRadius', { radiusKm })}
      topOffset={topOffset}
    />
  );
}

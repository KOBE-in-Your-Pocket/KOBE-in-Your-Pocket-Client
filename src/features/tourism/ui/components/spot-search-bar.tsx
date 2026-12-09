import { useTranslation } from 'react-i18next';

import { useSpotSearchStore } from '../../store/use-spot-search-store';

import { MapSearchBar } from '@/shared/ui';

/**
 * 地図画面（観光モード）上部に表示する、スポット名での検索バー。
 * 見た目は共通部品 {@link MapSearchBar} に委譲し、ここでは {@link useSpotSearchStore} と繋ぐ。
 */
export function SpotSearchBar() {
  const { t } = useTranslation();
  const keyword = useSpotSearchStore((state) => state.keyword);
  const setKeyword = useSpotSearchStore((state) => state.setKeyword);

  return (
    <MapSearchBar
      value={keyword}
      onChangeText={setKeyword}
      placeholder={t('map.search.placeholder')}
      clearLabel={t('map.search.clear')}
    />
  );
}

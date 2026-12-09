import { useTranslation } from 'react-i18next';

import { useShelterSearchStore } from '../../store/use-shelter-search-store';

import { MapSearchBar } from '@/shared/ui';

/**
 * 地図画面（避難所モード）上部に表示する、避難所名での検索バー（#861）。
 * 見た目は共通部品 {@link MapSearchBar} に委譲し、ここでは {@link useShelterSearchStore} と繋ぐ。
 */
export function ShelterSearchBar() {
  const { t } = useTranslation();
  const keyword = useShelterSearchStore((state) => state.keyword);
  const setKeyword = useShelterSearchStore((state) => state.setKeyword);

  return (
    <MapSearchBar
      value={keyword}
      onChangeText={setKeyword}
      placeholder={t('map.search.shelterPlaceholder')}
      clearLabel={t('map.search.clear')}
    />
  );
}

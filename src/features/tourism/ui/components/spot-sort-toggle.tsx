import { useTranslation } from 'react-i18next';

import { useSpotSortStore } from '../../store/use-spot-sort-store';

import type { SpotSortOrder } from '../../store/use-spot-sort-store';

import { SegmentedControl } from '@/shared/ui';

const SORT_ORDERS: SpotSortOrder[] = ['all', 'ranking'];

/**
 * 観光一覧の並び（すべて・ランキング）を切り替えるセグメントコントロール（#844）。
 */
export function SpotSortToggle() {
  const { t } = useTranslation();
  const sortOrder = useSpotSortStore((state) => state.sortOrder);
  const setSortOrder = useSpotSortStore((state) => state.setSortOrder);

  const segments = SORT_ORDERS.map((order) => ({
    value: order,
    label: t(`tourism.spotList.sort.${order}`),
  }));

  return <SegmentedControl segments={segments} value={sortOrder} onChange={setSortOrder} />;
}

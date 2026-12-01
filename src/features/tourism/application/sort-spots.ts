import type { Spot } from '../domain/spot';
import type { SpotSortOrder } from '../store/use-spot-sort-store';

type SortableSpot = Pick<Spot, 'viewCount'> & { distanceKm: number | null };

/**
 * 観光スポット一覧の並べ替えを行う純粋関数。
 *
 * 'all': 距離があれば近い順、無ければ元の順（API の並び＝スポットの ID 順）のまま。
 * 'ranking': 閲覧数の多い順 → 距離が近い順 → 元の順。viewCount が無いスポットは 0 扱い。
 *
 * Array.prototype.sort は安定ソートが保証されているため、比較結果が同じ要素同士は
 * 元の順（＝取りうる最終的なタイブレーク）のまま残る。
 */
export function sortSpots<T extends SortableSpot>(spots: T[], order: SpotSortOrder): T[] {
  return [...spots].sort((a, b) => {
    if (order === 'ranking') {
      const viewDiff = (b.viewCount ?? 0) - (a.viewCount ?? 0);
      if (viewDiff !== 0) return viewDiff;
    }
    return compareDistance(a.distanceKm, b.distanceKm);
  });
}

/** 距離が無い（null）ほうを後ろにする。両方 null なら同順位。 */
function compareDistance(a: number | null, b: number | null): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a - b;
}

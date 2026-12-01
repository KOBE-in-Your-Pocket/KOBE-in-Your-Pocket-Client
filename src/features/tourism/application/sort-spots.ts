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
 * 元の順（＝取りうる最終的なタイブレーク）のまま残る。距離が無い場合は Infinity 扱いにすることで、
 * 位置情報の有無に関わらず一本の比較関数で両方のモードを扱う。
 */
export function sortSpots<T extends SortableSpot>(spots: T[], order: SpotSortOrder): T[] {
  return [...spots].sort((a, b) => {
    if (order === 'ranking') {
      const viewDiff = (b.viewCount ?? 0) - (a.viewCount ?? 0);
      if (viewDiff !== 0) return viewDiff;
    }
    return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
  });
}

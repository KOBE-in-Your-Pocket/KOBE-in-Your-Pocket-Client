import type { GeoCoordinates } from '@/shared/lib/geo';

/**
 * 現在地から選択中の半径内に避難所が1件も無いときの案内（#702）を出すべきかを判定する。
 *
 * データ自体が空（起動直後のシード未完了など）のときは「圏内に無い」とは言えないため対象外にする
 * （`totalShelterCount`）。住所タップ等で圏外の避難所がピン留め表示されているときも、
 * 避難所が出ているのに「無い」と案内する矛盾を避けるため対象外にする（`hasSelectedShelter`）。
 */
export function shouldShowRadiusEmptyNotice({
  coords,
  totalShelterCount,
  withinRadiusCount,
  isPending,
  isError,
  hasSelectedShelter,
}: {
  coords: GeoCoordinates | null;
  totalShelterCount: number;
  withinRadiusCount: number;
  isPending: boolean;
  isError: boolean;
  hasSelectedShelter: boolean;
}): boolean {
  return (
    coords !== null &&
    !isPending &&
    !isError &&
    totalShelterCount > 0 &&
    withinRadiusCount === 0 &&
    !hasSelectedShelter
  );
}

import { sortSpots } from '../sort-spots';

type TestSpot = {
  id: string;
  viewCount?: number;
  distanceKm: number | null;
};

const spot = (id: string, viewCount: number | undefined, distanceKm: number | null): TestSpot => ({
  id,
  viewCount,
  distanceKm,
});

describe('sortSpots', () => {
  describe("'all'", () => {
    it('距離があるときは近い順に並べる', () => {
      const spots = [spot('a', undefined, 3), spot('b', undefined, 1), spot('c', undefined, 2)];

      const result = sortSpots(spots, 'all');

      expect(result.map((s) => s.id)).toEqual(['b', 'c', 'a']);
    });

    it('距離が無いときは元の順（API の並び＝スポットの ID 順）のまま変えない', () => {
      // 入力順と ID のアルファベット順が異なることを確認材料にする。
      const spots = [
        spot('spot-c', undefined, null),
        spot('spot-a', undefined, null),
        spot('spot-b', undefined, null),
      ];

      const result = sortSpots(spots, 'all');

      expect(result.map((s) => s.id)).toEqual(['spot-c', 'spot-a', 'spot-b']);
    });

    it('同じ配列参照を書き換えない', () => {
      const spots = [spot('a', undefined, 2), spot('b', undefined, 1)];
      const original = [...spots];

      sortSpots(spots, 'all');

      expect(spots).toEqual(original);
    });
  });

  describe("'ranking'", () => {
    it('閲覧数の多い順に並べる', () => {
      const spots = [spot('a', 1, null), spot('b', 10, null), spot('c', 5, null)];

      const result = sortSpots(spots, 'ranking');

      expect(result.map((s) => s.id)).toEqual(['b', 'c', 'a']);
    });

    it('閲覧数が同じときは現在地から近い順に並べる', () => {
      const spots = [spot('a', 5, 3), spot('b', 5, 1), spot('c', 5, 2)];

      const result = sortSpots(spots, 'ranking');

      expect(result.map((s) => s.id)).toEqual(['b', 'c', 'a']);
    });

    it('閲覧数が同じで位置情報も無いときはスポットの ID 順（元の順）のまま', () => {
      const spots = [spot('spot-c', 5, null), spot('spot-a', 5, null), spot('spot-b', 5, null)];

      const result = sortSpots(spots, 'ranking');

      expect(result.map((s) => s.id)).toEqual(['spot-c', 'spot-a', 'spot-b']);
    });

    it('閲覧数が同じで、片方だけ距離があるときは距離があるほうを先に出す（NaN にならない）', () => {
      const spots = [spot('a', 5, null), spot('b', 5, 3)];

      const result = sortSpots(spots, 'ranking');

      expect(result.map((s) => s.id)).toEqual(['b', 'a']);
    });

    it('viewCount が無いスポットは 0 扱いで、末尾に並ぶが一覧から外れない', () => {
      const spots = [spot('a', undefined, null), spot('b', 3, null), spot('c', undefined, null)];

      const result = sortSpots(spots, 'ranking');

      expect(result.map((s) => s.id)).toEqual(['b', 'a', 'c']);
      expect(result).toHaveLength(3);
    });

    it('閲覧数 0 と viewCount 無しが混ざっても同じ扱いで、元の順を保つ', () => {
      const spots = [
        spot('spot-c', 0, null),
        spot('spot-a', undefined, null),
        spot('spot-b', 0, null),
      ];

      const result = sortSpots(spots, 'ranking');

      expect(result.map((s) => s.id)).toEqual(['spot-c', 'spot-a', 'spot-b']);
    });

    it("backend が一覧で viewCount を返さず全件 0 扱いのときは、'all' と同じ並びになる", () => {
      const spots = [
        spot('spot-c', undefined, 3),
        spot('spot-a', undefined, 1),
        spot('spot-b', undefined, 2),
      ];

      const result = sortSpots(spots, 'ranking');

      expect(result.map((s) => s.id)).toEqual(['spot-a', 'spot-b', 'spot-c']);
    });

    it('入力配列を書き換えない', () => {
      const spots = [spot('a', 1, null), spot('b', 10, null)];
      const original = [...spots];

      sortSpots(spots, 'ranking');

      expect(spots).toEqual(original);
    });
  });
});

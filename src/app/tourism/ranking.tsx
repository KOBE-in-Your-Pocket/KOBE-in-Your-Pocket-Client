import { RankingScreen } from '@/features/tourism';

/**
 * 観光スポットの人気ランキング画面のルート（`/tourism/ranking`、#844）。
 *
 * app 層はルーティングのみを担う薄いシェル。画面の中身は tourism feature の
 * {@link RankingScreen} が持つ。
 */
export default function RankingRoute() {
  return <RankingScreen />;
}

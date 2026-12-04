import { useQuery } from '@tanstack/react-query';

import { fetchWeather } from '../infrastructure/api/weather-api';

export const WEATHER_QUERY_KEY = ['weather'] as const;

// backend のバッチ周期に合わせる
export const WEATHER_STALE_TIME_MS = 15 * 60 * 1000;

// 地図を開いたままでも取り直す間隔（#848）。
// 地図タブはマウントされ続けるため、これが無いと最初の 1 回しか取得せず、
// fetchedAt から 30 分（WEATHER_OUTDATED_THRESHOLD_MS）を過ぎた時点で「天気を取得できませんでした」になる。
// 取得した時点でデータはすでに最大 15 分（バッチ周期）古いので、バッチ周期と同じ 15 分で取り直すと
// 30 分の判定にほぼ余裕がなくなる。余裕を持たせるため短めにする（最も古くても約 20 分に収まる）
export const WEATHER_REFETCH_INTERVAL_MS = 5 * 60 * 1000;

export function useWeather() {
  return useQuery({
    queryKey: WEATHER_QUERY_KEY,
    queryFn: fetchWeather,
    staleTime: WEATHER_STALE_TIME_MS,
    refetchInterval: WEATHER_REFETCH_INTERVAL_MS,
  });
}

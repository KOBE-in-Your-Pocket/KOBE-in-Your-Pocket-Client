import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { WEATHER_QUERY_KEY, WEATHER_STALE_TIME_MS } from './use-weather';

/**
 * アプリが前面に戻ったとき、天気が古ければすぐに取り直す（#849）。
 *
 * 地図を開いたまま画面を消すとアプリは裏に回り、その間は refetchInterval（#848）のタイマーも止まる。
 * 前面に戻った直後に次の取り直しを待つと、その間「天気を取得できませんでした」が出続けるため、ここで取り直す。
 * TanStack Query の focusManager をアプリ全体でつなぐと天気以外のクエリの動きも変わるため、天気だけに閉じている。
 *
 * @returns 前面に戻ったことによる取り直しの最中なら true
 */
export function useRefetchWeatherOnForeground(): boolean {
  const queryClient = useQueryClient();
  const [isRefetchingOnForeground, setIsRefetchingOnForeground] = useState(false);

  useEffect(() => {
    let isSubscribed = true;
    let previousState = AppState.currentState;

    const subscription = AppState.addEventListener('change', (nextState) => {
      const cameToForeground = previousState !== 'active' && nextState === 'active';
      previousState = nextState;
      if (!cameToForeground) return;

      // staleTime（15 分）を過ぎていないなら取り直さない。
      // query.isStale() は画面側が持つ前回の結果を見るため、裏にいた間の経過が反映されないことがある。
      // 今の時刻で判定し直す isStaleByTime を使う
      const query = queryClient.getQueryCache().find({ queryKey: WEATHER_QUERY_KEY });
      if (!query || !query.isStaleByTime(WEATHER_STALE_TIME_MS)) return;

      setIsRefetchingOnForeground(true);
      // 失敗しても reject しない（throwOnError の既定は false）。結果は useWeather 側の状態に出る
      void queryClient
        .refetchQueries({ queryKey: WEATHER_QUERY_KEY, type: 'active' })
        .finally(() => {
          if (isSubscribed) setIsRefetchingOnForeground(false);
        });
    });

    return () => {
      isSubscribed = false;
      subscription.remove();
    };
  }, [queryClient]);

  return isRefetchingOnForeground;
}

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';

import { fetchWeather } from '../../infrastructure/api/weather-api';
import { useWeather, WEATHER_REFETCH_INTERVAL_MS } from '../use-weather';

jest.mock('../../infrastructure/api/weather-api', () => ({
  fetchWeather: jest.fn(),
}));

const mockFetchWeather = jest.mocked(fetchWeather);

const WEATHER = {
  fetchedAt: '2026-11-12T05:39:55Z',
  observation: { at: '2026-11-12T05:35:00Z', mmPerHour: 1.65 },
  forecasts: [{ at: '2026-11-12T05:45:00Z', mmPerHour: 0.85 }],
};

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });

  function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }

  return Wrapper;
}

describe('useWeather', () => {
  beforeEach(() => {
    mockFetchWeather.mockReset();
  });

  it('取得関数の天気データが取れる', async () => {
    mockFetchWeather.mockResolvedValue(WEATHER);

    const { result } = renderHook(() => useWeather(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(WEATHER);
  });

  it('取得に失敗すると isError になる', async () => {
    mockFetchWeather.mockRejectedValue(new Error('network'));

    const { result } = renderHook(() => useWeather(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  describe('開いたままのときの取り直し（#848）', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('一定間隔ごとに取り直して、新しいデータに変わる', async () => {
      const NEXT_WEATHER = { ...WEATHER, fetchedAt: '2026-11-12T05:54:55Z' };
      mockFetchWeather.mockResolvedValueOnce(WEATHER).mockResolvedValueOnce(NEXT_WEATHER);

      const { result } = renderHook(() => useWeather(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.data).toEqual(WEATHER));
      expect(mockFetchWeather).toHaveBeenCalledTimes(1);

      await act(async () => {
        await jest.advanceTimersByTimeAsync(WEATHER_REFETCH_INTERVAL_MS);
      });

      await waitFor(() => expect(result.current.data).toEqual(NEXT_WEATHER));
      expect(mockFetchWeather).toHaveBeenCalledTimes(2);
    });

    it('取り直しに失敗しても、前回のデータを持ち続ける', async () => {
      mockFetchWeather.mockResolvedValueOnce(WEATHER).mockRejectedValueOnce(new Error('network'));

      const { result } = renderHook(() => useWeather(), { wrapper: createWrapper() });
      await waitFor(() => expect(result.current.data).toEqual(WEATHER));
      // useQuery は読まれたプロパティが変わったときだけ再レンダーするため、取り直す前に isError を読んでおく
      expect(result.current.isError).toBe(false);

      await act(async () => {
        await jest.advanceTimersByTimeAsync(WEATHER_REFETCH_INTERVAL_MS);
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.data).toEqual(WEATHER);
    });
  });
});

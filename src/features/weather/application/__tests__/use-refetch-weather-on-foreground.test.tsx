import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { PropsWithChildren } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

import { fetchWeather } from '../../infrastructure/api/weather-api';
import { useRefetchWeatherOnForeground } from '../use-refetch-weather-on-foreground';
import { useWeather } from '../use-weather';

jest.mock('../../infrastructure/api/weather-api', () => ({
  fetchWeather: jest.fn(),
}));

const mockFetchWeather = jest.mocked(fetchWeather);

const WEATHER = {
  fetchedAt: '2026-11-12T05:39:55Z',
  observation: { at: '2026-11-12T05:35:00Z', mmPerHour: 0 },
  forecasts: [],
};

// staleTime（15 分）を過ぎたかどうかを Date.now で切り替える
const START_MS = Date.parse('2026-11-12T05:40:00Z');
const AFTER_STALE_MS = START_MS + 16 * 60 * 1000;
const BEFORE_STALE_MS = START_MS + 10 * 60 * 1000;

let emitAppState: (state: AppStateStatus) => void;
const mockRemove = jest.fn();

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });

  function Wrapper({ children }: PropsWithChildren) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  }

  return Wrapper;
}

// 地図の天気マークと同じく、useWeather と一緒に使う
function useWeatherWithForegroundRefetch() {
  const weather = useWeather();
  const isRefetchingOnForeground = useRefetchWeatherOnForeground();
  return { data: weather.data, isRefetchingOnForeground };
}

async function renderAndWaitFirstFetch() {
  const hook = renderHook(() => useWeatherWithForegroundRefetch(), { wrapper: createWrapper() });
  await waitFor(() => expect(hook.result.current.data).toEqual(WEATHER));
  expect(mockFetchWeather).toHaveBeenCalledTimes(1);
  return hook;
}

describe('useRefetchWeatherOnForeground', () => {
  let nowMs: number;

  beforeEach(() => {
    mockFetchWeather.mockReset();
    mockFetchWeather.mockResolvedValue(WEATHER);
    mockRemove.mockReset();
    nowMs = START_MS;
    jest.spyOn(Date, 'now').mockImplementation(() => nowMs);
    Object.defineProperty(AppState, 'currentState', { value: 'active', configurable: true });
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      emitAppState = listener;
      return { remove: mockRemove };
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('裏から前面に戻ったとき、天気が古ければ取り直す', async () => {
    await renderAndWaitFirstFetch();

    act(() => emitAppState('background'));
    nowMs = AFTER_STALE_MS;
    act(() => emitAppState('active'));

    await waitFor(() => expect(mockFetchWeather).toHaveBeenCalledTimes(2));
  });

  it('前面に戻っても、天気がまだ新しければ取り直さない', async () => {
    await renderAndWaitFirstFetch();

    act(() => emitAppState('background'));
    nowMs = BEFORE_STALE_MS;
    act(() => emitAppState('active'));

    expect(mockFetchWeather).toHaveBeenCalledTimes(1);
  });

  it('前面のまま active が来ても取り直さない', async () => {
    await renderAndWaitFirstFetch();

    nowMs = AFTER_STALE_MS;
    act(() => emitAppState('active'));

    expect(mockFetchWeather).toHaveBeenCalledTimes(1);
  });

  it('取り直しの最中だけ true を返す', async () => {
    const { result } = await renderAndWaitFirstFetch();
    expect(result.current.isRefetchingOnForeground).toBe(false);

    let resolveRefetch: (value: typeof WEATHER) => void = () => {};
    mockFetchWeather.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveRefetch = resolve;
        }),
    );

    act(() => emitAppState('background'));
    nowMs = AFTER_STALE_MS;
    act(() => emitAppState('active'));

    await waitFor(() => expect(result.current.isRefetchingOnForeground).toBe(true));

    await act(async () => {
      resolveRefetch(WEATHER);
    });

    await waitFor(() => expect(result.current.isRefetchingOnForeground).toBe(false));
  });

  it('取り直しに失敗しても、最後は false に戻る', async () => {
    const { result } = await renderAndWaitFirstFetch();
    mockFetchWeather.mockRejectedValueOnce(new Error('network'));

    act(() => emitAppState('background'));
    nowMs = AFTER_STALE_MS;
    act(() => emitAppState('active'));

    await waitFor(() => expect(mockFetchWeather).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current.isRefetchingOnForeground).toBe(false));
  });

  it('アンマウントすると購読を解除する', async () => {
    const { unmount } = await renderAndWaitFirstFetch();

    unmount();

    expect(mockRemove).toHaveBeenCalledTimes(1);
  });
});

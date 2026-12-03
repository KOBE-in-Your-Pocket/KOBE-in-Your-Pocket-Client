import type { Rainfall, Weather } from '../weather';
import { getWeatherMarkKind, pickForecastRainfall } from '../weather-mark';

const OBSERVED_AT = '2026-11-12T02:25:00Z';

function minutesLater(minutes: number): string {
  return new Date(Date.parse(OBSERVED_AT) + minutes * 60 * 1000).toISOString();
}

// backend と同じく、観測時刻から 10 分刻みの予報を作る
function buildWeather(current: number, forecastValues: number[] = []): Weather {
  const forecasts: Rainfall[] = forecastValues.map((mmPerHour, index) => ({
    at: minutesLater((index + 1) * 10),
    mmPerHour,
  }));

  return {
    fetchedAt: OBSERVED_AT,
    observation: { at: OBSERVED_AT, mmPerHour: current },
    forecasts,
  };
}

function withForecasts(current: number, forecasts: Rainfall[]): Weather {
  return { ...buildWeather(current), forecasts };
}

describe('getWeatherMarkKind（60 分後の予報で決める、#850）', () => {
  it.each([
    [0, 'noRain'],
    [0.01, 'lightRain'],
    [2.99, 'lightRain'],
    [3, 'rain'],
    [9.99, 'rain'],
    [10, 'heavyRain'],
    [50, 'heavyRain'],
  ] as const)('60 分後の降水強度が %s mm/h なら %s', (later, expected) => {
    expect(getWeatherMarkKind(buildWeather(0, [0, 0, 0, 0, 0, later]))).toBe(expected);
  });

  it('今雨が降っていても、60 分後に止んでいれば晴れ', () => {
    expect(getWeatherMarkKind(buildWeather(20, [20, 20, 20, 20, 20, 0]))).toBe('noRain');
  });

  it('今は降っていなくても、60 分後に雨なら雨', () => {
    expect(getWeatherMarkKind(buildWeather(0, [0, 0, 0, 0, 0, 5]))).toBe('rain');
  });

  it('途中に強い雨があっても、60 分後の値だけで決める', () => {
    expect(getWeatherMarkKind(buildWeather(0, [0, 0, 30, 0, 0, 0]))).toBe('noRain');
  });

  it('予報が 0 件なら今の観測値で決める', () => {
    expect(getWeatherMarkKind(buildWeather(1, []))).toBe('lightRain');
    expect(getWeatherMarkKind(buildWeather(0, []))).toBe('noRain');
  });
});

describe('pickForecastRainfall', () => {
  it('60 分ちょうどの予報があればそれを使う', () => {
    const weather = buildWeather(0, [1, 2, 3, 4, 5, 6]);
    expect(pickForecastRainfall(weather)).toEqual({ at: minutesLater(60), mmPerHour: 6 });
  });

  it('60 分ちょうどが無ければ、60 分に一番近い予報を使う（先が短いとき）', () => {
    const weather = buildWeather(0, [1, 2, 3, 4]);
    expect(pickForecastRainfall(weather)).toEqual({ at: minutesLater(40), mmPerHour: 4 });
  });

  it('60 分ちょうどが無ければ、60 分に一番近い予報を使う（先が長いとき）', () => {
    const weather = withForecasts(0, [
      { at: minutesLater(30), mmPerHour: 1 },
      { at: minutesLater(65), mmPerHour: 2 },
      { at: minutesLater(90), mmPerHour: 3 },
    ]);
    expect(pickForecastRainfall(weather)).toEqual({ at: minutesLater(65), mmPerHour: 2 });
  });

  it('60 分から同じ近さの予報が 2 つあれば、後の時刻を使う', () => {
    const weather = withForecasts(0, [
      { at: minutesLater(50), mmPerHour: 1 },
      { at: minutesLater(70), mmPerHour: 2 },
    ]);
    expect(pickForecastRainfall(weather)).toEqual({ at: minutesLater(70), mmPerHour: 2 });
  });

  it('時刻が読めない予報は飛ばす', () => {
    const weather = withForecasts(0, [
      { at: minutesLater(40), mmPerHour: 1 },
      { at: 'not a date', mmPerHour: 9 },
    ]);
    expect(pickForecastRainfall(weather)).toEqual({ at: minutesLater(40), mmPerHour: 1 });
  });

  it('時刻が読める予報が無ければ、一番後ろの予報を使う', () => {
    const weather = withForecasts(0, [
      { at: 'not a date', mmPerHour: 1 },
      { at: 'also not a date', mmPerHour: 2 },
    ]);
    expect(pickForecastRainfall(weather)).toEqual({ at: 'also not a date', mmPerHour: 2 });
  });

  it('観測時刻が読めなければ、一番後ろの予報を使う', () => {
    const weather: Weather = {
      ...buildWeather(0, [1, 2, 3]),
      observation: { at: 'not a date', mmPerHour: 0 },
    };
    expect(pickForecastRainfall(weather)).toEqual({ at: minutesLater(30), mmPerHour: 3 });
  });

  it('予報が 0 件なら今の観測値を使う', () => {
    const weather = buildWeather(4, []);
    expect(pickForecastRainfall(weather)).toEqual({ at: OBSERVED_AT, mmPerHour: 4 });
  });
});

import { parseWeatherTime, type Rainfall, type Weather } from './weather';

// 天気マークの種類。API から晴れ・曇りはわからないため、判定は降水強度だけで行う。
// 画面では noRain を「晴れ」として出す（#783）。
// 60 分後の天気で決めるようにしたため、「まもなく雨（曇り）」はなくした（#850）
export type WeatherMarkKind = 'noRain' | 'lightRain' | 'rain' | 'heavyRain';

// 区切りの値（mm/h）。気象庁の雨の強さの呼び方を目安にしている
export const RAIN_THRESHOLD_MM_PER_HOUR = 3;
export const HEAVY_RAIN_THRESHOLD_MM_PER_HOUR = 10;

// 天気マークで出す天気の時刻（観測時刻から）。
// データは最大 15 分ほど古いので、今から見ると「だいたい 1 時間後」になる（#850）
export const FORECAST_LEAD_MS = 60 * 60 * 1000;

// 降水強度から天気マークの種類を決める
function kindFromMmPerHour(mmPerHour: number): WeatherMarkKind {
  if (mmPerHour >= HEAVY_RAIN_THRESHOLD_MM_PER_HOUR) {
    return 'heavyRain';
  }
  if (mmPerHour >= RAIN_THRESHOLD_MM_PER_HOUR) {
    return 'rain';
  }
  if (mmPerHour > 0) {
    return 'lightRain';
  }
  return 'noRain';
}

/**
 * 天気マークに使う降水強度を選ぶ（#850）。
 *
 * - 観測時刻から 60 分後に一番近い予報を使う（同じ近さなら後の時刻）
 * - 時刻が読めない予報しか無いときは、一番後ろ（時刻の昇順なので一番先）の予報を使う
 * - 予報が 1 件も無いときだけ、今の観測値を使う
 */
export function pickForecastRainfall({ observation, forecasts }: Weather): Rainfall {
  if (forecasts.length === 0) {
    return observation;
  }

  const observedAt = parseWeatherTime(observation.at);
  if (observedAt === null) {
    return forecasts[forecasts.length - 1];
  }

  const targetAt = observedAt + FORECAST_LEAD_MS;
  let picked: Rainfall | null = null;
  let pickedDistance = Number.POSITIVE_INFINITY;

  for (const forecast of forecasts) {
    const forecastAt = parseWeatherTime(forecast.at);
    if (forecastAt === null) continue;

    const distance = Math.abs(forecastAt - targetAt);
    if (distance <= pickedDistance) {
      picked = forecast;
      pickedDistance = distance;
    }
  }

  return picked ?? forecasts[forecasts.length - 1];
}

// 60 分後の予報から天気マークの種類を決める（今雨が降っていても、60 分後に止んでいれば晴れ）
export function getWeatherMarkKind(weather: Weather): WeatherMarkKind {
  return kindFromMmPerHour(pickForecastRainfall(weather).mmPerHour);
}

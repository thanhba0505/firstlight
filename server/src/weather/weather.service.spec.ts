import { WeatherService, mapWmoWeatherCode, parseIsoLocalMinutes } from './weather.service';

describe('WeatherService', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('maps WMO weather codes to concise Vietnamese ambient labels', () => {
    expect(mapWmoWeatherCode(0)).toBe('Trời quang');
    expect(mapWmoWeatherCode(45)).toBe('Sương mù nhẹ');
    expect(mapWmoWeatherCode(63)).toBe('Mưa rào');
    expect(mapWmoWeatherCode(95)).toBe('Giông bão');
  });

  it('parses ISO sunrise/sunset timestamps into local minutes', () => {
    expect(parseIsoLocalMinutes('2026-12-02T05:56', 354)).toBe(356);
    expect(parseIsoLocalMinutes('2026-12-02T17:32', 1058)).toBe(1052);
    expect(parseIsoLocalMinutes(undefined, 354)).toBe(354);
  });

  it('caches Open-Meteo responses per rounded coordinate bucket', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 26.4, weather_code: 1 },
        daily: { sunrise: ['2026-12-02T06:01'], sunset: ['2026-12-02T17:40'] },
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const service = new WeatherService();
    const first = await service.getCurrentWeather(10.8231, 106.6297);
    const second = await service.getCurrentWeather(10.84, 106.61);

    expect(first.temperatureC).toBe(26);
    expect(first.sunriseMinutes).toBe(361);
    expect(first.sunsetMinutes).toBe(1060);
    expect(first.cached).toBe(false);
    expect(second.cached).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('returns graceful ambient fallback when upstream fails', async () => {
    global.fetch = jest
      .fn()
      .mockRejectedValue(new Error('network down')) as unknown as typeof fetch;

    const service = new WeatherService();
    const res = await service.getCurrentWeather(10.8, 106.6);

    expect(res.temperatureC).toBe(24);
    expect(res.conditionLabel).toBe('Sương sớm');
  });
});

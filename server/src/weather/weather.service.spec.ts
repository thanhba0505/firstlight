import { WeatherService, mapWmoWeatherCode } from './weather.service';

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

  it('caches Open-Meteo responses per rounded coordinate bucket', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        current: { temperature_2m: 26.4, weather_code: 1 },
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const service = new WeatherService();
    const first = await service.getCurrentWeather(10.8231, 106.6297);
    const second = await service.getCurrentWeather(10.84, 106.61);

    expect(first.temperatureC).toBe(26);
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

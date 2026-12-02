import { Injectable } from '@nestjs/common';

export interface WeatherResponse {
  temperatureC: number;
  weatherCode: number;
  conditionLabel: string;
  cached: boolean;
  fetchedAt: string;
}

interface CacheEntry {
  data: WeatherResponse;
  expiresAt: number;
}

interface OpenMeteoPayload {
  current?: {
    temperature_2m?: number;
    weather_code?: number;
  };
}

const CACHE_TTL_MS = 15 * 60 * 1000;

export function mapWmoWeatherCode(code: number): string {
  if (code === 0) return 'Trời quang';
  if (code <= 2) return 'Ít mây';
  if (code === 3) return 'Nhiều mây';
  if (code === 45 || code === 48) return 'Sương mù nhẹ';
  if (code >= 51 && code <= 57) return 'Mưa phùn';
  if (code >= 61 && code <= 67) return 'Mưa rào';
  if (code >= 71 && code <= 77) return 'Tuyết rơi';
  if (code >= 80 && code <= 82) return 'Mưa rào rải rác';
  if (code >= 95) return 'Giông bão';
  return 'Dịu mát';
}

@Injectable()
export class WeatherService {
  private readonly cache = new Map<string, CacheEntry>();

  async getCurrentWeather(lat: number, lon: number): Promise<WeatherResponse> {
    const safeLat = Number.isFinite(lat) ? Math.min(90, Math.max(-90, lat)) : 10.8231;
    const safeLon = Number.isFinite(lon) ? Math.min(180, Math.max(-180, lon)) : 106.6297;
    const cacheKey = `${safeLat.toFixed(1)},${safeLon.toFixed(1)}`;

    const now = Date.now();
    const cachedEntry = this.cache.get(cacheKey);
    if (cachedEntry && cachedEntry.expiresAt > now) {
      return { ...cachedEntry.data, cached: true };
    }

    try {
      const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${safeLat.toFixed(4)}` +
        `&longitude=${safeLon.toFixed(4)}&current=temperature_2m,weather_code&timezone=auto`;
      const response = await fetch(url, { signal: AbortSignal.timeout(4000) });

      if (!response.ok) {
        return this.fallbackWeather();
      }

      const payload = (await response.json()) as OpenMeteoPayload;
      const temp = payload.current?.temperature_2m;
      const code = payload.current?.weather_code;

      if (typeof temp !== 'number' || typeof code !== 'number') {
        return this.fallbackWeather();
      }

      const fresh: WeatherResponse = {
        temperatureC: Math.round(temp),
        weatherCode: code,
        conditionLabel: mapWmoWeatherCode(code),
        cached: false,
        fetchedAt: new Date(now).toISOString(),
      };

      this.cache.set(cacheKey, { data: fresh, expiresAt: now + CACHE_TTL_MS });
      return fresh;
    } catch {
      return this.fallbackWeather();
    }
  }

  private fallbackWeather(): WeatherResponse {
    return {
      temperatureC: 24,
      weatherCode: 1,
      conditionLabel: 'Sương sớm',
      cached: false,
      fetchedAt: new Date().toISOString(),
    };
  }
}

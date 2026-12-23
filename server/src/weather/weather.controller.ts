import { Controller, Get, Header, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { WeatherResponse, WeatherService } from './weather.service';

@ApiTags('Weather')
@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get()
  @Header('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=1800')
  @ApiOperation({ summary: 'Fetch current cached weather from Open-Meteo' })
  @ApiQuery({ name: 'lat', required: false, example: 10.8231 })
  @ApiQuery({ name: 'lon', required: false, example: 106.6297 })
  async getWeather(
    @Query('lat') latParam?: string,
    @Query('lon') lonParam?: string,
  ): Promise<WeatherResponse> {
    const lat = latParam ? Number.parseFloat(latParam) : 10.8231;
    const lon = lonParam ? Number.parseFloat(lonParam) : 106.6297;
    return this.weatherService.getCurrentWeather(lat, lon);
  }
}

import { Controller, Get, Post, Body } from '@nestjs/common';
import { CountriesService } from './countries.service';

@Controller('countries')
export class CountriesController {
  constructor(private readonly countriesService: CountriesService) {}

  @Get('api-list')
  async getCountriesFromAPI(): Promise<string[]> {
    return this.countriesService.getCountriesFromAPI();
  }

  @Post('api-cities')
  async getCitiesFromAPI(@Body() body: { country: string }): Promise<string[]> {
    return this.countriesService.getCitiesFromAPI(body.country);
  }
}

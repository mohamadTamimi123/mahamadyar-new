import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '@nestjs/common';
import { CountryService } from './country.service';
import { Country } from './country.entity';

@Controller('countries')
export class CountryController {
  constructor(private readonly countryService: CountryService) {}

  @Get()
  async findAll(@Query('search') search?: string): Promise<Country[]> {
    const countries = await this.countryService.findAll();
    
    if (search) {
      return countries.filter(country => 
        country.name.toLowerCase().includes(search.toLowerCase()) ||
        country.region?.toLowerCase().includes(search.toLowerCase()) ||
        country.subregion?.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    return countries;
  }

  @Get('stats')
  async getStats(): Promise<{
    countriesCount: number;
    citiesCount: number;
    countriesWithCities: number;
    averageCitiesPerCountry: number;
    servicesStatus: {
      countriesService: boolean;
      citiesService: boolean;
      geoNamesAPI: boolean;
      countriesNowAPI: boolean;
    };
  }> {
    return this.countryService.getStats();
  }

  @Get('api-list')
  async getCountriesFromAPI(): Promise<any[]> {
    return this.countryService.getCountriesFromAPI();
  }

  @Post('api-cities')
  async getCitiesFromAPI(@Body() body: { country: string }): Promise<any[]> {
    return this.countryService.getCitiesFromAPI(body.country);
  }

  @Get('iso/:code')
  async findByIsoCode(@Param('code') code: string): Promise<Country | null> {
    return this.countryService.findByIsoCode(code);
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Country | null> {
    return this.countryService.findOne(+id);
  }

  @Post()
  async create(@Body() countryData: Partial<Country>): Promise<Country> {
    return this.countryService.create(countryData);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() countryData: Partial<Country>): Promise<Country | null> {
    return this.countryService.update(+id, countryData);
  }

  @Delete(':id')
  async delete(@Param('id') id: string): Promise<void> {
    return this.countryService.delete(+id);
  }

  @Post('seed')
  async seedCountries(): Promise<{ message: string }> {
    await this.countryService.seedCountriesFromAPI();
    return { message: 'Countries seeded successfully from API' };
  }

  @Post('seed-cities')
  async seedCities(): Promise<{ message: string }> {
    await this.countryService.seedCitiesFromAPI();
    return { message: 'Cities seeded successfully from API' };
  }

  @Post('sync-all')
  async syncAllData(): Promise<{ message: string }> {
    try {
      console.log('🌍 Starting full database sync...');
      
      // First seed countries
      console.log('📊 Seeding countries from REST Countries API...');
      await this.countryService.seedCountriesFromAPI();
      
      // Then seed cities
      console.log('🏙️ Seeding cities from GeoNames API...');
      await this.countryService.seedCitiesFromAPI();
      
      console.log('✅ Full database sync completed successfully!');
      return { message: 'تمام اطلاعات کشورها و شهرها با موفقیت همگام‌سازی شد' };
    } catch (error) {
      console.error('❌ Error during full sync:', error);
      throw error;
    }
  }
}

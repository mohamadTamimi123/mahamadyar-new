import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
// CountryService removed - using external APIs now

export async function seedCountriesAndCities() {
  console.log('🌍 Countries and cities are now fetched from external APIs');
  console.log('✅ No local seeding needed - using external APIs');
}

if (require.main === module) {
  seedCountriesAndCities();
}

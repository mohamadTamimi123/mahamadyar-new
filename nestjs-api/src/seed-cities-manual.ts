import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { config as loadEnv } from 'dotenv';
// Country and City entities removed - using external APIs now

loadEnv();

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: +(process.env.DB_PORT || 5432),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_DATABASE || 'nestjs_db',
  entities: [],
  synchronize: false,
});

async function seedCitiesManually() {
  console.log('🌍 Cities are now fetched from external APIs');
  console.log('✅ No local seeding needed - using external APIs');
}

if (require.main === module) {
  seedCitiesManually();
}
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

async function checkDatabase() {
  try {
    await AppDataSource.initialize();
    console.log('✅ Database connection established');

    console.log('📊 Countries and cities are now fetched from external APIs');
    console.log('🏙️ No local database tables for countries/cities needed');

  } catch (error) {
    console.error('❌ Error checking database:', error);
  } finally {
    await AppDataSource.destroy();
  }
}

checkDatabase();

"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
require("reflect-metadata");
const typeorm_1 = require("typeorm");
const dotenv_1 = require("dotenv");
(0, dotenv_1.config)();
const AppDataSource = new typeorm_1.DataSource({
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
    }
    catch (error) {
        console.error('❌ Error checking database:', error);
    }
    finally {
        await AppDataSource.destroy();
    }
}
checkDatabase();
//# sourceMappingURL=check-database.js.map
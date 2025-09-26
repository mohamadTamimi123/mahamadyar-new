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
async function seedCitiesManually() {
    console.log('🌍 Cities are now fetched from external APIs');
    console.log('✅ No local seeding needed - using external APIs');
}
if (require.main === module) {
    seedCitiesManually();
}
//# sourceMappingURL=seed-cities-manual.js.map
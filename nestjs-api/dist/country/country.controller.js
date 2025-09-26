"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CountryController = void 0;
const common_1 = require("@nestjs/common");
const country_service_1 = require("./country.service");
let CountryController = class CountryController {
    countryService;
    constructor(countryService) {
        this.countryService = countryService;
    }
    async findAll(search) {
        const countries = await this.countryService.findAll();
        if (search) {
            return countries.filter(country => country.name.toLowerCase().includes(search.toLowerCase()) ||
                country.region?.toLowerCase().includes(search.toLowerCase()) ||
                country.subregion?.toLowerCase().includes(search.toLowerCase()));
        }
        return countries;
    }
    async getStats() {
        return this.countryService.getStats();
    }
    async getCountriesFromAPI() {
        return this.countryService.getCountriesFromAPI();
    }
    async getCitiesFromAPI(body) {
        return this.countryService.getCitiesFromAPI(body.country);
    }
    async findByIsoCode(code) {
        return this.countryService.findByIsoCode(code);
    }
    async findOne(id) {
        return this.countryService.findOne(+id);
    }
    async create(countryData) {
        return this.countryService.create(countryData);
    }
    async update(id, countryData) {
        return this.countryService.update(+id, countryData);
    }
    async delete(id) {
        return this.countryService.delete(+id);
    }
    async seedCountries() {
        await this.countryService.seedCountriesFromAPI();
        return { message: 'Countries seeded successfully from API' };
    }
    async seedCities() {
        await this.countryService.seedCitiesFromAPI();
        return { message: 'Cities seeded successfully from API' };
    }
    async syncAllData() {
        try {
            console.log('🌍 Starting full database sync...');
            console.log('📊 Seeding countries from REST Countries API...');
            await this.countryService.seedCountriesFromAPI();
            console.log('🏙️ Seeding cities from GeoNames API...');
            await this.countryService.seedCitiesFromAPI();
            console.log('✅ Full database sync completed successfully!');
            return { message: 'تمام اطلاعات کشورها و شهرها با موفقیت همگام‌سازی شد' };
        }
        catch (error) {
            console.error('❌ Error during full sync:', error);
            throw error;
        }
    }
};
exports.CountryController = CountryController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('stats'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('api-list'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "getCountriesFromAPI", null);
__decorate([
    (0, common_1.Post)('api-cities'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "getCitiesFromAPI", null);
__decorate([
    (0, common_1.Get)('iso/:code'),
    __param(0, (0, common_1.Param)('code')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "findByIsoCode", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "create", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "delete", null);
__decorate([
    (0, common_1.Post)('seed'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "seedCountries", null);
__decorate([
    (0, common_1.Post)('seed-cities'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "seedCities", null);
__decorate([
    (0, common_1.Post)('sync-all'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], CountryController.prototype, "syncAllData", null);
exports.CountryController = CountryController = __decorate([
    (0, common_1.Controller)('countries'),
    __metadata("design:paramtypes", [country_service_1.CountryService])
], CountryController);
//# sourceMappingURL=country.controller.js.map
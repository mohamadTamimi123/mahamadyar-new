import { CountryService } from './country.service';
import { Country } from './country.entity';
export declare class CountryController {
    private readonly countryService;
    constructor(countryService: CountryService);
    findAll(search?: string): Promise<Country[]>;
    getStats(): Promise<{
        countriesCount: number;
        citiesCount: number;
        countriesWithCities: number;
        averageCitiesPerCountry: number;
        servicesStatus: {
            countriesService: boolean;
            citiesService: boolean;
            countriesNowAPI: boolean;
        };
    }>;
    getCountriesFromAPI(): Promise<any[]>;
    getCitiesFromAPI(body: {
        country: string;
    }): Promise<any[]>;
    findByIsoCode(code: string): Promise<Country | null>;
    findOne(id: string): Promise<Country | null>;
    create(countryData: Partial<Country>): Promise<Country>;
    update(id: string, countryData: Partial<Country>): Promise<Country | null>;
    delete(id: string): Promise<void>;
    seedCountries(): Promise<{
        message: string;
    }>;
    seedCities(): Promise<{
        message: string;
    }>;
    syncAllData(): Promise<{
        message: string;
    }>;
}

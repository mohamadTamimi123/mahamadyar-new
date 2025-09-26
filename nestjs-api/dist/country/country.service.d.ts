import { Repository } from 'typeorm';
import { Country } from './country.entity';
import { City } from '../city/city.entity';
export declare class CountryService {
    private countryRepository;
    private cityRepository;
    constructor(countryRepository: Repository<Country>, cityRepository: Repository<City>);
    findAll(): Promise<Country[]>;
    findOne(id: number): Promise<Country | null>;
    findByIsoCode(isoCode: string): Promise<Country | null>;
    create(countryData: Partial<Country>): Promise<Country>;
    update(id: number, countryData: Partial<Country>): Promise<Country | null>;
    delete(id: number): Promise<void>;
    getCountriesFromAPI(): Promise<any[]>;
    getCitiesFromAPI(countryName: string): Promise<any[]>;
    seedCountriesFromAPI(): Promise<void>;
    seedCitiesFromAPI(): Promise<void>;
    getStats(): Promise<{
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
    }>;
}

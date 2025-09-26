import { Injectable } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class CountriesService {
  async getCountriesFromAPI(): Promise<string[]> {
    try {
      const response = await axios.get('https://countriesnow.space/api/v0.1/countries');
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching countries from API:', error);
      throw new Error('خطا در دریافت لیست کشورها از API');
    }
  }

  async getCitiesFromAPI(countryName: string): Promise<string[]> {
    try {
      const response = await axios.post('https://countriesnow.space/api/v0.1/countries/cities', {
        country: countryName
      });
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching cities from API:', error);
      throw new Error(`خطا در دریافت لیست شهرهای ${countryName} از API`);
    }
  }
}

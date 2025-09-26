"use client";

import { useEffect, useState } from 'react';

type Country = { 
  id?: number; 
  name: string; 
  iso_code?: string; 
  region?: string | null; 
  subregion?: string | null;
  // API fields
  country?: string;
  iso2?: string;
  iso3?: string;
  population?: number;
  capital?: string;
  currency?: string;
  phone?: string;
  continent?: string;
};
type City = { id: number; name: string; country_id: number; state_province?: string | null; population?: number | null };
type Stats = {
  countriesCount: number;
  citiesCount: number;
  countriesWithCities: number;
  averageCitiesPerCountry: number;
  servicesStatus: {
    countriesService: boolean;
    citiesService: boolean;
    countriesNowAPI: boolean;
  };
};

export default function AdminLocationsPage() {
  const [tab, setTab] = useState<'countries' | 'cities'>('countries');
  const [countries, setCountries] = useState<Country[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [snack, setSnack] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [search, setSearch] = useState('');
  const [useApiData, setUseApiData] = useState(true);
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [countrySearch, setCountrySearch] = useState<string>('');
  const [showCountryDropdown, setShowCountryDropdown] = useState<boolean>(false);
  const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

  async function loadStats() {
    try {
      const res = await fetch(`${apiBase}/countries/stats`);
      const data = await res.json();
      setStats(data);
    } catch {
      showSnack('error', 'خطا در بارگیری آمار');
    }
  }

  async function loadCountries() {
    try {
      if (useApiData) {
        const res = await fetch(`${apiBase}/countries/api-list`);
        const data = await res.json();
        setCountries(Array.isArray(data) ? data : []);
      } else {
        const res = await fetch(`${apiBase}/countries`);
        const data = await res.json();
        setCountries(Array.isArray(data) ? data : []);
      }
    } catch {
      showSnack('error', 'خطا در بارگیری کشورها');
    }
  }

  async function loadCities() {
    setCitiesLoading(true);
    try {
      if (useApiData && selectedCountry) {
        const res = await fetch(`${apiBase}/countries/api-cities`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ country: selectedCountry })
        });
        const data = await res.json();
        setCities(Array.isArray(data) ? data.map((city: string, index: number) => ({ 
          id: index, 
          name: city, 
          country_id: 0 
        })) : []);
      } else {
        const res = await fetch(`${apiBase}/cities`);
        const data = await res.json();
        setCities(Array.isArray(data) ? data : []);
      }
    } catch {
      showSnack('error', 'خطا در بارگیری شهرها');
    } finally {
      setCitiesLoading(false);
    }
  }



  useEffect(() => {
    loadStats();
    loadCountries();
    if (!useApiData) {
      loadCities();
    }
  }, [useApiData]);

  useEffect(() => {
    if (useApiData && selectedCountry) {
      loadCities();
    }
  }, [selectedCountry]);

  // Auto-select first country when countries are loaded and we're in API mode
  useEffect(() => {
    if (useApiData && countries.length > 0 && !selectedCountry) {
      setSelectedCountry(countries[0].name || countries[0].country);
    }
  }, [countries, useApiData, selectedCountry]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showCountryDropdown && !target.closest('.country-dropdown')) {
        setShowCountryDropdown(false);
        setCountrySearch('');
      }
    };

    if (showCountryDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showCountryDropdown]);

  const filteredCountries = countries.filter(c => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      (c.country || '').toLowerCase().includes(q) ||
      (c.iso_code || c.iso2 || '').toLowerCase().includes(q) ||
      (c.region || c.continent || '').toLowerCase().includes(q) ||
      (c.subregion || '').toLowerCase().includes(q) ||
      (c.capital || '').toLowerCase().includes(q)
    );
  });

  const filteredCountriesForSelect = countries.filter(c => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return true;
    const countryName = c.name || c.country || '';
    return countryName.toLowerCase().includes(q);
  });

  const filteredCities = cities.filter(c => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return c.name.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-2xl font-bold">کشورها و شهرها</h1>
            <p className="text-sky-100">مدیریت لیست کشورها و شهرها و ایمپورت خودکار از API</p>
          </div>
      
        </div>
      </div>

    

      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-2">
            <button onClick={() => setTab('countries')} className={`rounded-md px-3 py-1.5 text-sm ${tab === 'countries' ? 'bg-indigo-600 text-white' : 'border'}`}>کشورها</button>
            <button onClick={() => setTab('cities')} className={`rounded-md px-3 py-1.5 text-sm ${tab === 'cities' ? 'bg-indigo-600 text-white' : 'border'}`}>شهرها</button>
          </div>
          <div className="flex gap-2 w-full sm:w-auto">
            {tab === 'cities' && useApiData && (
              <div className="relative min-w-40 country-dropdown">
                <div 
                  className="rounded-lg border px-3 py-2 focus:border-transparent focus:ring-2 focus:ring-indigo-500 cursor-pointer bg-white"
                  onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm">
                      {selectedCountry || 'انتخاب کشور'}
                    </span>
                    <div className="flex items-center gap-1">
                      {citiesLoading && (
                        <svg className="animate-spin h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      )}
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
                
                {showCountryDropdown && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-lg shadow-lg z-50 max-h-60 overflow-hidden">
                    <div className="p-2 border-b" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        placeholder="جستجو کشور..."
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        className="w-full px-2 py-1 text-sm border rounded focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        autoFocus
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto">
                      {filteredCountriesForSelect.length === 0 ? (
                        <div className="px-3 py-2 text-sm text-gray-500">کشوری یافت نشد</div>
                      ) : (
                        filteredCountriesForSelect.map((country, index) => (
                          <div
                            key={index}
                            className="px-3 py-2 text-sm hover:bg-gray-100 cursor-pointer"
                            onClick={() => {
                              setSelectedCountry(country.name || country.country);
                              setShowCountryDropdown(false);
                              setCountrySearch('');
                            }}
                          >
                            {country.name || country.country}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            
          </div>
         
        </div>
      </div>

      {tab === 'countries' ? (
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">نام</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">کد ISO</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">منطقه/قاره</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">پایتخت</th>
                  {useApiData && <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">جمعیت</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredCountries.length === 0 ? (
                  <tr><td colSpan={useApiData ? 5 : 4} className="px-6 py-8 text-center text-gray-500">کشوری یافت نشد</td></tr>
                ) : filteredCountries.map((c, index) => (
                  <tr key={c.id || index} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm">{c.name || c.country}</td>
                    <td className="px-6 py-3 text-sm ltr:font-mono">{c.iso_code || c.iso2 || '—'}</td>
                    <td className="px-6 py-3 text-sm">{c.region || c.continent || '—'}</td>
                    <td className="px-6 py-3 text-sm">{c.capital || '—'}</td>
                    {useApiData && <td className="px-6 py-3 text-sm">{c.population ? c.population.toLocaleString() : '—'}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">نام</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">استان/ایالت</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500">جمعیت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {citiesLoading ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <svg className="animate-spin h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span className="text-gray-600">در حال بارگیری شهرها...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredCities.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                      {useApiData && !selectedCountry ? 'در حال بارگیری کشورها...' : 'شهری یافت نشد'}
                    </td>
                  </tr>
                ) : filteredCities.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50">
                    <td className="px-6 py-3 text-sm">{c.name}</td>
                    <td className="px-6 py-3 text-sm">{c.state_province || '—'}</td>
                    <td className="px-6 py-3 text-sm">{c.population ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {snack && (
        <div className="fixed right-4 top-20 z-50">
          <div className={`rounded-lg border px-4 py-3 text-sm shadow-lg ${snack.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'}`}>{snack.message}</div>
        </div>
      )}
    </div>
  );
}



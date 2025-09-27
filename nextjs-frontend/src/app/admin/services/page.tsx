"use client";

import { useEffect, useState } from 'react';

type ServiceStatus = {
  name: string;
  status: 'active' | 'inactive' | 'error';
  description: string;
  lastChecked: string;
  responseTime?: number;
};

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

export default function AdminServicesPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<string>('');
  const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

  async function loadStats() {
    try {
      setLoading(true);
      const startTime = Date.now();
      const res = await fetch(`${apiBase}/countries/stats`);
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();
      const responseTime = Date.now() - startTime;
      
      // Ensure the data has the expected structure
      const normalizedData = {
        countriesCount: data.countriesCount || 0,
        citiesCount: data.citiesCount || 0,
        countriesWithCities: data.countriesWithCities || 0,
        averageCitiesPerCountry: data.averageCitiesPerCountry || 0,
        servicesStatus: data.servicesStatus || {
          countriesService: false,
          citiesService: false,
          countriesNowAPI: false
        },
        responseTime: responseTime
      };
      
      setStats(normalizedData);
      setLastUpdate(new Date().toLocaleString('fa-IR'));
    } catch (error) {
      console.error('Error loading stats:', error);
      // Set default stats on error
      setStats({
        countriesCount: 0,
        citiesCount: 0,
        countriesWithCities: 0,
        averageCitiesPerCountry: 0,
        servicesStatus: {
          countriesService: false,
          citiesService: false,
          countriesNowAPI: false
        },
        responseTime: 0
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const getServiceStatus = (): ServiceStatus[] => {
    if (!stats) return [];

    return [
      {
        name: 'سرویس کشورها',
        status: stats.servicesStatus?.countriesService ? 'active' : 'inactive',
        description: stats.servicesStatus?.countriesService 
          ? `فعال - ${stats.countriesCount || 0} کشور در دیتابیس` 
          : 'غیرفعال - هیچ کشوری در دیتابیس وجود ندارد',
        lastChecked: lastUpdate,
        responseTime: stats.responseTime
      },
      {
        name: 'سرویس شهرها',
        status: 'active',
        description: 'فعال - استفاده از CountriesNow API برای بارگیری شهرها',
        lastChecked: lastUpdate,
        responseTime: stats.responseTime
      },
      {
        name: 'CountriesNow API',
        status: stats.servicesStatus?.countriesNowAPI ? 'active' : 'error',
        description: stats.servicesStatus?.countriesNowAPI 
          ? 'فعال - API در دسترس و پاسخگو' 
          : 'خطا - API غیرقابل دسترس یا پاسخگو نیست',
        lastChecked: lastUpdate,
        responseTime: stats.responseTime
      }
    ];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'inactive':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'error':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return (
          <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        );
      case 'inactive':
        return (
          <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      case 'error':
        return (
          <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        );
      default:
        return null;
    }
  };

  const services = getServiceStatus();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-2xl font-bold">وضعیت سرویس‌ها</h1>
            <p className="text-blue-100">نمایش وضعیت کلی سیستم و سرویس‌های خارجی</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-blue-100">آخرین به‌روزرسانی</p>
            <p className="text-lg font-semibold">{lastUpdate || 'در حال بارگیری...'}</p>
          </div>
        </div>
      </div>

      {/* Refresh Button */}
      <div className="flex justify-end">
        <button
          onClick={loadStats}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {loading ? (
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          ) : (
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          )}
          {loading ? 'در حال بارگیری...' : 'به‌روزرسانی'}
        </button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service, index) => (
          <div key={index} className={`rounded-xl border p-6 shadow-sm ${getStatusColor(service.status)}`}>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {getStatusIcon(service.status)}
                  <h3 className="text-lg font-semibold">{service.name}</h3>
                </div>
                <p className="text-sm mb-3">{service.description}</p>
                <div className="text-xs text-gray-500">
                  <p>آخرین بررسی: {service.lastChecked}</p>
                  {service.responseTime && (
                    <p>زمان پاسخ: {service.responseTime}ms</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* System Stats */}
      {stats && (
        <div className="rounded-xl border bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-xl font-bold">آمار سیستم</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{stats.countriesCount}</p>
              <p className="text-sm text-gray-600">کل کشورها</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{stats.citiesCount}</p>
              <p className="text-sm text-gray-600">کل شهرها</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{stats.countriesWithCities}</p>
              <p className="text-sm text-gray-600">کشورهای دارای شهر</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{stats.averageCitiesPerCountry}</p>
              <p className="text-sm text-gray-600">میانگین شهرها</p>
            </div>
          </div>
        </div>
      )}

      {/* Auto-refresh Info */}
      <div className="rounded-xl border bg-blue-50 p-4 text-blue-800">
        <div className="flex items-center gap-2">
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p className="text-sm font-medium">اطلاعات</p>
        </div>
        <p className="mt-1 text-sm">
          این صفحه هر 30 ثانیه به‌روزرسانی می‌شود. می‌توانید با دکمه "به‌روزرسانی" نیز به صورت دستی آمار را بروز کنید.
        </p>
      </div>
    </div>
  );
}

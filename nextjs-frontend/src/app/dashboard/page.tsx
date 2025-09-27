"use client";

import { useState, useEffect } from 'react';

const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://72.60.81.203:5000';

interface ActivityLog {
  id: number;
  activity_type: string;
  description: string;
  created_at: string;
  metadata?: any;
  people: {
    name: string;
    last_name?: string;
  };
}

export default function DashboardPage() {
  const [recentActivities, setRecentActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecentActivities();
  }, []);

  const loadRecentActivities = async () => {
    try {
      setLoading(true);
      
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('app_user');
      
      if (!token || !userStr) {
        return;
      }
      
      const user = JSON.parse(userStr);
      
      const response = await fetch(`${apiBase}/activity-logs/user/${user.id}/recent?limit=5`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setRecentActivities(data);
      }
    } catch (error) {
      console.error('Error loading recent activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (activityType: string) => {
    switch (activityType) {
      case 'PROFILE_COMPLETED':
        return (
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        );
      case 'PROFILE_PHOTO_SET':
        return (
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
            <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        );
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'همین الان';
    } else if (diffInHours < 24) {
      return `${diffInHours} ساعت پیش`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} روز پیش`;
    }
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">داشبورد</h1>
        <p className="mt-1 text-sm text-gray-600">خوش آمدید! اینجا خلاصه‌ای از فعالیت‌ها و اطلاعات شما نمایش داده می‌شود.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-xl border p-5 bg-white">
          <div className="text-sm text-gray-600">خانواده</div>
          <div className="mt-2 text-2xl font-semibold">—</div>
          <div className="mt-1 text-xs text-gray-500">اعضای خانواده شما</div>
        </div>
        <div className="rounded-xl border p-5 bg-white">
          <div className="text-sm text-gray-600">درخواست‌ها</div>
          <div className="mt-2 text-2xl font-semibold">—</div>
          <div className="mt-1 text-xs text-gray-500">درخواست‌های در انتظار</div>
        </div>
        <div className="rounded-xl border p-5 bg-white">
          <div className="text-sm text-gray-600">اعلان‌ها</div>
          <div className="mt-2 text-2xl font-semibold">—</div>
          <div className="mt-1 text-xs text-gray-500">اعلان‌های اخیر</div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border p-5 bg-white lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">فعالیت‌های اخیر</h2>
            <button className="text-sm text-indigo-600 hover:text-indigo-700">مشاهده همه</button>
          </div>
          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600 mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">در حال بارگیری...</p>
              </div>
            ) : recentActivities.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-sm">موردی برای نمایش وجود ندارد</p>
              </div>
            ) : (
              recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                  {getActivityIcon(activity.activity_type)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {activity.people.name} {activity.people.last_name || ''} • {formatDate(activity.created_at)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        <div className="rounded-xl border p-5 bg-white">
          <h2 className="text-lg font-semibold">میانبرها</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <a href="/dashboard/profile" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">پروفایل</a>
            <a href="/dashboard/family" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">خانواده</a>
            <a href="/dashboard/events" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">رویدادها</a>
            <a href="/dashboard/calendar" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">تقویم</a>
            <a href="/dashboard/notifications" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">اعلان‌ها</a>
            <a href="/dashboard/requests" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">درخواست‌ها</a>
            <a href="/dashboard/settings" className="rounded-md border px-3 py-2 text-center hover:bg-gray-50">تنظیمات</a>
          </div>
        </div>
      </div>
    </div>
  );
}



"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://72.60.81.203:5000';

interface User {
  id: number;
  name: string;
  last_name?: string;
  email: string;
  phone?: string;
  profile_photo?: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  people?: {
    id: number;
    name: string;
    last_name?: string;
    birth_date?: string;
    birth_place?: string;
    job?: string;
    current_location?: string;
    country?: string;
    city?: string;
    profile_photo?: string;
    profile_completed: boolean;
    is_deceased: boolean;
    death_date?: string;
    photos?: Array<{
      id: number;
      url: string;
      caption?: string;
      created_at: string;
    }>;
  };
}

interface Event {
  id: number;
  title: string;
  description?: string;
  date: string;
  type: string;
  location?: string;
}

export default function ProfilePage() {
  const router = useRouter();
  
  const [user, setUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'photos' | 'events' | 'family'>('info');

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      // Get user info from localStorage first
      const userData = localStorage.getItem('app_user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      }

      // Fetch detailed user profile from API
      const response = await fetch(`${apiBase}/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      let userProfile = null;
      if (response.ok) {
        userProfile = await response.json();
        setUser(userProfile);
      }

      // Load user's events if they have a family profile
      if (userProfile?.people?.id) {
        const eventsResponse = await fetch(`${apiBase}/events?personId=${userProfile.people.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (eventsResponse.ok) {
          const eventsData = await eventsResponse.json();
          setEvents(eventsData);
        }
      }

    } catch (err: any) {
      console.error('Error loading user profile:', err);
      setError(err.message || 'خطا در بارگیری پروفایل');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateAge = (birthDate: string) => {
    const birth = new Date(birthDate);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'birthday':
        return '🎂';
      case 'death_anniversary':
        return '🕊️';
      case 'wedding':
        return '💒';
      case 'funeral':
        return '🕊️';
      case 'quran':
        return '📖';
      case 'meeting':
        return '👥';
      default:
        return '📅';
    }
  };

  const getEventTypeLabel = (type: string) => {
    switch (type) {
      case 'birthday': return 'تولد';
      case 'death_anniversary': return 'سالگرد وفات';
      case 'wedding': return 'عروسی';
      case 'funeral': return 'ختم';
      case 'quran': return 'قرآن';
      case 'meeting': return 'جلسه';
      default: return 'رویداد';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">در حال بارگیری...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">خطا</h2>
          <p className="text-gray-600 mb-4">{error || 'کاربر یافت نشد'}</p>
          <button
            onClick={() => router.push('/dashboard')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            بازگشت به داشبورد
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
        {/* Profile Header Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-6">
          <div className="flex items-start space-x-6">
            {/* Profile Photo */}
            <div className="flex-shrink-0">
              {user.profile_photo ? (
                <img
                  src={user.profile_photo}
                  alt={`${user.name} ${user.last_name || ''}`}
                  className="w-24 h-24 rounded-2xl object-cover shadow-sm"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-2xl font-semibold text-indigo-600 shadow-sm">
                  {user.name?.charAt(0) || '?'}
                </div>
              )}
            </div>

            {/* Basic Info */}
            <div className="flex-1">
              <h1 className="text-2xl font-semibold text-gray-900 mb-3">
                {user.name} {user.last_name || ''}
              </h1>
              
              <div className="flex items-center space-x-3 mb-6">
                {user.is_active ? (
                  <div className="flex items-center px-3 py-1.5 rounded-full bg-green-50 text-green-700">
                    <div className="w-2 h-2 rounded-full bg-green-500 ml-2"></div>
                    <span className="text-sm font-medium">فعال</span>
                  </div>
                ) : (
                  <div className="flex items-center px-3 py-1.5 rounded-full bg-gray-50 text-gray-700">
                    <div className="w-2 h-2 rounded-full bg-gray-400 ml-2"></div>
                    <span className="text-sm font-medium">غیرفعال</span>
                  </div>
                )}
                
                {user.people && (
                  <div className="flex items-center px-3 py-1.5 rounded-full bg-blue-50 text-blue-700">
                    <div className="w-2 h-2 rounded-full bg-blue-500 ml-2"></div>
                    <span className="text-sm font-medium">کاربر فعال</span>
                  </div>
                )}
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {user.people?.birth_date && (
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">تاریخ تولد</p>
                    <p className="font-semibold text-gray-900">{formatDate(user.people.birth_date)}</p>
                    {!user.people.is_deceased && (
                      <p className="text-xs text-gray-400 mt-1">{calculateAge(user.people.birth_date)} سال</p>
                    )}
                  </div>
                )}
                
                {user.people?.job && (
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">شغل</p>
                    <p className="font-semibold text-gray-900">{user.people.job}</p>
                  </div>
                )}
                
                {user.people?.country && (
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">محل سکونت</p>
                    <p className="font-semibold text-gray-900">{user.people.city ? `${user.people.city}, ${user.people.country}` : user.people.country}</p>
                  </div>
                )}
                
                {user.email && (
                  <div className="bg-gray-50 p-4 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">ایمیل</p>
                    <p className="font-mono text-sm text-gray-900">{user.email}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-2">
            <nav className="flex space-x-1">
              {[
                { id: 'info', label: 'اطلاعات', icon: (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                  </svg>
                )},
                { id: 'family', label: 'خانواده', icon: (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                  </svg>
                )},
                { id: 'photos', label: 'عکس‌ها', icon: (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                  </svg>
                )},
                { id: 'events', label: 'رویدادها', icon: (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5a2.25 2.25 0 002.25-2.25m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5a2.25 2.25 0 012.25 2.25v7.5" />
                  </svg>
                )}
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 py-3 px-4 rounded-xl font-medium text-sm transition-all ${
                    activeTab === tab.id
                      ? 'bg-indigo-50 text-indigo-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          {activeTab === 'info' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-6">اطلاعات شخصی</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">اطلاعات پایه</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between py-3 border-b border-gray-100">
                        <span className="text-gray-600">نام</span>
                        <span className="font-medium text-gray-900">{user.name}</span>
                      </div>
                      {user.last_name && (
                        <div className="flex items-center justify-between py-3 border-b border-gray-100">
                          <span className="text-gray-600">نام خانوادگی</span>
                          <span className="font-medium text-gray-900">{user.last_name}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between py-3 border-b border-gray-100">
                        <span className="text-gray-600">ایمیل</span>
                        <span className="font-medium text-gray-900">{user.email}</span>
                      </div>
                      {user.phone && (
                        <div className="flex items-center justify-between py-3 border-b border-gray-100">
                          <span className="text-gray-600">شماره تلفن</span>
                          <span className="font-medium text-gray-900">{user.phone}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between py-3 border-b border-gray-100">
                        <span className="text-gray-600">تاریخ عضویت</span>
                        <span className="font-medium text-gray-900">{formatDate(user.created_at)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">اطلاعات تماس و شغل</h3>
                    <div className="space-y-4">
                      {user.people?.job && (
                        <div className="flex items-center justify-between py-3 border-b border-gray-100">
                          <span className="text-gray-600">شغل</span>
                          <span className="font-medium text-gray-900">{user.people.job}</span>
                        </div>
                      )}
                      {user.people?.current_location && (
                        <div className="flex items-center justify-between py-3 border-b border-gray-100">
                          <span className="text-gray-600">آدرس فعلی</span>
                          <span className="font-medium text-gray-900">{user.people.current_location}</span>
                        </div>
                      )}
                      {user.people?.country && (
                        <div className="flex items-center justify-between py-3 border-b border-gray-100">
                          <span className="text-gray-600">کشور</span>
                          <span className="font-medium text-gray-900">{user.people.country}</span>
                        </div>
                      )}
                      {user.people?.city && (
                        <div className="flex items-center justify-between py-3 border-b border-gray-100">
                          <span className="text-gray-600">شهر</span>
                          <span className="font-medium text-gray-900">{user.people.city}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'family' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-6">روابط خانوادگی</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {user.people ? (
                    <div className="md:col-span-2">
                      <div className="bg-gray-50 p-6 rounded-2xl">
                        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">پروفایل خانوادگی</h3>
                        <div className="flex items-center space-x-4">
                          <div className="w-14 h-14 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center">
                            <span className="text-lg font-semibold text-indigo-600">{user.people.name?.charAt(0) || '?'}</span>
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-gray-900">{user.people.name} {user.people.last_name || ''}</p>
                            <button
                              onClick={() => router.push(`/dashboard/family/${user.people.id}`)}
                              className="text-sm text-indigo-600 hover:text-indigo-800 font-medium mt-1"
                            >
                              مشاهده پروفایل
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="md:col-span-2 text-center py-16 text-gray-500">
                      <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-2xl flex items-center justify-center">
                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
                        </svg>
                      </div>
                      <p className="text-gray-600 mb-4">پروفایل خانوادگی ایجاد نشده است</p>
                      <button
                        onClick={() => router.push('/dashboard/family')}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                      >
                        ایجاد پروفایل خانوادگی
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'photos' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-6">عکس‌ها</h2>
                
                {user.people?.photos && user.people.photos.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {user.people.photos.map((photo) => (
                      <div key={photo.id} className="relative group">
                        <img
                          src={photo.url}
                          alt={photo.caption || 'عکس'}
                          className="w-full h-32 object-cover rounded-2xl shadow-sm hover:shadow-md transition-shadow"
                        />
                        {photo.caption && (
                          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent text-white p-3 rounded-b-2xl">
                            <p className="text-sm font-medium truncate">{photo.caption}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 text-gray-500">
                    <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-2xl flex items-center justify-center">
                      <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                      </svg>
                    </div>
                    <p className="text-gray-600">هنوز عکسی اضافه نشده است</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'events' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-6">رویدادها</h2>
                
                {events.length > 0 ? (
                  <div className="space-y-4">
                    {events.map((event) => (
                      <div key={event.id} className="flex items-start space-x-4 p-6 bg-gray-50 rounded-2xl">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                          <span className="text-xl">{getEventTypeIcon(event.type)}</span>
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900 mb-1">{event.title}</h3>
                          <p className="text-sm text-gray-600 mb-2">
                            {getEventTypeLabel(event.type)} • {formatDate(event.date)}
                          </p>
                          {event.description && (
                            <p className="text-sm text-gray-700 mb-2">{event.description}</p>
                          )}
                          {event.location && (
                            <div className="flex items-center text-sm text-gray-500">
                              <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 6.627-5.373 12-12 12s-12-5.373-12-12 5.373-12 12-12 12 5.373 12 12z" />
                              </svg>
                              {event.location}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 text-gray-500">
                    <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-2xl flex items-center justify-center">
                      <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5a2.25 2.25 0 002.25-2.25m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5a2.25 2.25 0 012.25 2.25v7.5" />
                      </svg>
                    </div>
                    <p className="text-gray-600">هنوز رویدادی ثبت نشده است</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
    </div>
  );
}
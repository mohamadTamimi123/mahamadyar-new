"use client";

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://72.60.81.203:5000';

interface FamilyMember {
  id: number;
  name: string;
  last_name?: string;
  registration_code?: string;
  father_id?: number;
  spouse_id?: number;
  birth_date?: string;
  birth_place?: string;
  job?: string;
  current_location?: string;
  profile_photo?: string;
  profile_completed: boolean;
  is_deceased: boolean;
  death_date?: string;
  country?: string;
  city?: string;
  father?: {
    id: number;
    name: string;
    last_name?: string;
  };
  spouse?: {
    id: number;
    name: string;
    last_name?: string;
  };
  children?: FamilyMember[];
  photos?: Array<{
    id: number;
    url: string;
    caption?: string;
    created_at: string;
  }>;
  user?: {
    id: number;
    email: string;
    name: string;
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

export default function FamilyMemberProfile() {
  const router = useRouter();
  const params = useParams();
  const memberId = params.id as string;
  
  const [member, setMember] = useState<FamilyMember | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'info' | 'photos' | 'events' | 'family'>('info');

  useEffect(() => {
    if (memberId) {
      loadMemberProfile();
    }
  }, [memberId]);

  const loadMemberProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      // Load member details with all relations
      const memberResponse = await fetch(`${apiBase}/people/${memberId}?with=photos`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!memberResponse.ok) {
        throw new Error('عضو خانواده یافت نشد');
      }

      const memberData = await memberResponse.json();
      setMember(memberData);

      // Load member's events
      const eventsResponse = await fetch(`${apiBase}/events?personId=${memberId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (eventsResponse.ok) {
        const eventsData = await eventsResponse.json();
        setEvents(eventsData);
      }

    } catch (err: any) {
      console.error('Error loading member profile:', err);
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

  if (error || !member) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">خطا</h2>
          <p className="text-gray-600 mb-4">{error || 'عضو خانواده یافت نشد'}</p>
          <button
            onClick={() => router.push('/dashboard/family')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            بازگشت به خانواده
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <button
          onClick={() => router.push('/dashboard/family')}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          بازگشت به خانواده
        </button>
        
        <div className="flex items-start space-x-6">
          {/* Profile Photo */}
          <div className="flex-shrink-0">
            {member.profile_photo ? (
              <img
                src={member.profile_photo}
                alt={`${member.name} ${member.last_name || ''}`}
                className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
              />
            ) : (
              <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center text-4xl font-bold text-gray-600 border-4 border-white shadow-lg">
                {member.name?.charAt(0) || '?'}
              </div>
            )}
          </div>

          {/* Basic Info */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {member.name} {member.last_name || ''}
            </h1>
            
            <div className="flex items-center space-x-4 mb-4">
              {member.is_deceased ? (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  مرحوم
                </span>
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  زنده
                </span>
              )}
              
              {member.user && (
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  کاربر فعال
                </span>
              )}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {member.birth_date && (
                <div className="bg-white p-3 rounded-lg border">
                  <p className="text-sm text-gray-600">تاریخ تولد</p>
                  <p className="font-semibold">{formatDate(member.birth_date)}</p>
                  {!member.is_deceased && (
                    <p className="text-xs text-gray-500">{calculateAge(member.birth_date)} سال</p>
                  )}
                </div>
              )}
              
              {member.job && (
                <div className="bg-white p-3 rounded-lg border">
                  <p className="text-sm text-gray-600">شغل</p>
                  <p className="font-semibold">{member.job}</p>
                </div>
              )}
              
              {member.country && (
                <div className="bg-white p-3 rounded-lg border">
                  <p className="text-sm text-gray-600">محل سکونت</p>
                  <p className="font-semibold">{member.city ? `${member.city}, ${member.country}` : member.country}</p>
                </div>
              )}
              
              {member.registration_code && (
                <div className="bg-white p-3 rounded-lg border">
                  <p className="text-sm text-gray-600">کد ثبت‌نام</p>
                  <p className="font-mono text-sm">{member.registration_code}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'info', label: 'اطلاعات', icon: '👤' },
            { id: 'family', label: 'خانواده', icon: '👨‍👩‍👧‍👦' },
            { id: 'photos', label: 'عکس‌ها', icon: '📸' },
            { id: 'events', label: 'رویدادها', icon: '📅' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-xl border p-6">
        {activeTab === 'info' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">اطلاعات شخصی</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-gray-900 mb-3">اطلاعات پایه</h3>
                <dl className="space-y-2">
                  <div className="flex justify-between">
                    <dt className="text-gray-600">نام:</dt>
                    <dd className="font-medium">{member.name}</dd>
                  </div>
                  {member.last_name && (
                    <div className="flex justify-between">
                      <dt className="text-gray-600">نام خانوادگی:</dt>
                      <dd className="font-medium">{member.last_name}</dd>
                    </div>
                  )}
                  {member.birth_date && (
                    <div className="flex justify-between">
                      <dt className="text-gray-600">تاریخ تولد:</dt>
                      <dd className="font-medium">{formatDate(member.birth_date)}</dd>
                    </div>
                  )}
                  {member.birth_place && (
                    <div className="flex justify-between">
                      <dt className="text-gray-600">محل تولد:</dt>
                      <dd className="font-medium">{member.birth_place}</dd>
                    </div>
                  )}
                  {member.is_deceased && member.death_date && (
                    <div className="flex justify-between">
                      <dt className="text-gray-600">تاریخ وفات:</dt>
                      <dd className="font-medium">{formatDate(member.death_date)}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-3">اطلاعات تماس و شغل</h3>
                <dl className="space-y-2">
                  {member.job && (
                    <div className="flex justify-between">
                      <dt className="text-gray-600">شغل:</dt>
                      <dd className="font-medium">{member.job}</dd>
                    </div>
                  )}
                  {member.current_location && (
                    <div className="flex justify-between">
                      <dt className="text-gray-600">آدرس فعلی:</dt>
                      <dd className="font-medium">{member.current_location}</dd>
                    </div>
                  )}
                  {member.country && (
                    <div className="flex justify-between">
                      <dt className="text-gray-600">کشور:</dt>
                      <dd className="font-medium">{member.country}</dd>
                    </div>
                  )}
                  {member.city && (
                    <div className="flex justify-between">
                      <dt className="text-gray-600">شهر:</dt>
                      <dd className="font-medium">{member.city}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'family' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">روابط خانوادگی</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Father */}
              {member.father && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2">پدر</h3>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                      {member.father.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="font-medium">{member.father.name} {member.father.last_name || ''}</p>
                      <button
                        onClick={() => router.push(`/dashboard/family/${member.father.id}`)}
                        className="text-sm text-indigo-600 hover:text-indigo-800"
                      >
                        مشاهده پروفایل
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Spouse */}
              {member.spouse && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h3 className="font-medium text-gray-900 mb-2">همسر</h3>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                      {member.spouse.name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <p className="font-medium">{member.spouse.name} {member.spouse.last_name || ''}</p>
                      <button
                        onClick={() => router.push(`/dashboard/family/${member.spouse.id}`)}
                        className="text-sm text-indigo-600 hover:text-indigo-800"
                      >
                        مشاهده پروفایل
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Children */}
              {member.children && member.children.length > 0 && (
                <div className="md:col-span-2">
                  <h3 className="font-medium text-gray-900 mb-3">فرزندان</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {member.children.map((child) => (
                      <div key={child.id} className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                            {child.name?.charAt(0) || '?'}
                          </div>
                          <div className="flex-1">
                            <p className="font-medium">{child.name} {child.last_name || ''}</p>
                            <button
                              onClick={() => router.push(`/dashboard/family/${child.id}`)}
                              className="text-sm text-indigo-600 hover:text-indigo-800"
                            >
                              مشاهده پروفایل
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'photos' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">عکس‌ها</h2>
            
            {member.photos && member.photos.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {member.photos.map((photo) => (
                  <div key={photo.id} className="relative group">
                    <img
                      src={photo.url}
                      alt={photo.caption || 'عکس'}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    {photo.caption && (
                      <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2 rounded-b-lg">
                        <p className="text-sm truncate">{photo.caption}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p>هنوز عکسی اضافه نشده است</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'events' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">رویدادها</h2>
            
            {events.length > 0 ? (
              <div className="space-y-4">
                {events.map((event) => (
                  <div key={event.id} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl">{getEventTypeIcon(event.type)}</div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{event.title}</h3>
                      <p className="text-sm text-gray-600 mb-1">
                        {getEventTypeLabel(event.type)} • {formatDate(event.date)}
                      </p>
                      {event.description && (
                        <p className="text-sm text-gray-700">{event.description}</p>
                      )}
                      {event.location && (
                        <p className="text-sm text-gray-500 mt-1">📍 {event.location}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p>هنوز رویدادی ثبت نشده است</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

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
    job?: string;
    current_location?: string;
    country?: string;
    city?: string;
    profile_photo?: string;
    profile_completed: boolean;
    is_deceased: boolean;
    photos?: Array<{
      id: number;
      url: string;
      caption?: string;
      created_at: string;
    }>;
  };
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [activeTab, setActiveTab] = useState<'info' | 'photos' | 'settings'>('info');
  const [form, setForm] = useState({
    name: '',
    last_name: '',
    email: '',
    phone: ''
  });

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
        setForm({
          name: parsedUser.name || '',
          last_name: parsedUser.last_name || '',
          email: parsedUser.email || '',
          phone: parsedUser.phone || ''
        });
      }

      // Fetch detailed user profile from API
      const response = await fetch(`${apiBase}/user/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const userProfile = await response.json();
        setUser(userProfile);
        setForm({
          name: userProfile.name || '',
          last_name: userProfile.last_name || '',
          email: userProfile.email || '',
          phone: userProfile.phone || ''
        });
      }

    } catch (err: any) {
      console.error('Error loading user profile:', err);
      setError(err.message || 'خطا در بارگیری پروفایل');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const response = await fetch(`${apiBase}/user/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'خطا در ذخیره تغییرات');
      }

      const updatedUser = await response.json();
      setUser(updatedUser);
      setEditing(false);
      
      // Update localStorage
      localStorage.setItem('app_user', JSON.stringify(updatedUser));
      window.dispatchEvent(new Event('app_user:update'));

    } catch (err: any) {
      console.error('Error saving profile:', err);
      setError(err.message || 'خطا در ذخیره تغییرات');
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('لطفاً فقط فایل‌های تصویری انتخاب کنید');
        return;
      }
      
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setError('حجم فایل نباید بیشتر از 5 مگابایت باشد');
        return;
      }
      
      setSelectedFile(file);
      setError(null);
    }
  };

  const handlePhotoUpload = async () => {
    if (!selectedFile || !user?.people) {
      setError('لطفاً فایل و پروفایل خانوادگی را انتخاب کنید');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const formData = new FormData();
      formData.append('photo', selectedFile);
      if (photoCaption.trim()) {
        formData.append('caption', photoCaption.trim());
      }

      const response = await fetch(`${apiBase}/people/${user.people.id}/photos`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'خطا در آپلود عکس');
      }

      // Reload user profile to get updated photos
      await loadUserProfile();
      
      // Reset form
      setSelectedFile(null);
      setPhotoCaption('');
      setShowPhotoUpload(false);

    } catch (err: any) {
      console.error('Error uploading photo:', err);
      setError(err.message || 'خطا در آپلود عکس');
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photoId: number) => {
    if (!user?.people) return;

    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      const response = await fetch(`${apiBase}/people/${user.people.id}/photos/${photoId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'خطا در حذف عکس');
      }

      // Reload user profile to get updated photos
      await loadUserProfile();

    } catch (err: any) {
      console.error('Error deleting photo:', err);
      setError(err.message || 'خطا در حذف عکس');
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

  if (loading && !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">در حال بارگیری پروفایل...</p>
        </div>
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">خطا</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={loadUserProfile}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            تلاش مجدد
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
            {user?.profile_photo ? (
              <img
                src={user.profile_photo}
                alt={`${user.name} ${user.last_name || ''}`}
                className="w-24 h-24 rounded-2xl object-cover shadow-sm"
              />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-2xl font-semibold text-indigo-600 shadow-sm">
                {user?.name?.charAt(0) || 'U'}
              </div>
            )}
          </div>

          {/* Basic Info */}
          <div className="flex-1">
            <h1 className="text-2xl font-semibold text-gray-900 mb-3">
              {user?.name} {user?.last_name || ''}
            </h1>
            
            <div className="flex items-center space-x-3 mb-6">
              {user?.is_active ? (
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
              
              {user?.people && (
                <div className="flex items-center px-3 py-1.5 rounded-full bg-blue-50 text-blue-700">
                  <div className="w-2 h-2 rounded-full bg-blue-500 ml-2"></div>
                  <span className="text-sm font-medium">پروفایل خانوادگی</span>
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {user?.email && (
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-xs text-gray-500 mb-1">ایمیل</p>
                  <p className="font-semibold text-gray-900 text-sm">{user.email}</p>
                </div>
              )}
              
              {user?.phone && (
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-xs text-gray-500 mb-1">تلفن</p>
                  <p className="font-semibold text-gray-900">{user.phone}</p>
                </div>
              )}
              
              {user?.created_at && (
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-xs text-gray-500 mb-1">تاریخ عضویت</p>
                  <p className="font-semibold text-gray-900 text-sm">{formatDate(user.created_at)}</p>
                </div>
              )}
              
              {user?.people?.birth_date && (
                <div className="bg-gray-50 p-4 rounded-xl">
                  <p className="text-xs text-gray-500 mb-1">تاریخ تولد</p>
                  <p className="font-semibold text-gray-900 text-sm">{formatDate(user.people.birth_date)}</p>
                  {!user.people.is_deceased && (
                    <p className="text-xs text-gray-400 mt-1">{calculateAge(user.people.birth_date)} سال</p>
                  )}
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
              { id: 'photos', label: 'عکس‌ها', icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                </svg>
              )},
              { id: 'settings', label: 'تنظیمات', icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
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
                      <span className="font-medium text-gray-900">{user?.name || 'تعریف نشده'}</span>
                    </div>
                    {user?.last_name && (
                      <div className="flex items-center justify-between py-3 border-b border-gray-100">
                        <span className="text-gray-600">نام خانوادگی</span>
                        <span className="font-medium text-gray-900">{user.last_name}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                      <span className="text-gray-600">ایمیل</span>
                      <span className="font-medium text-gray-900">{user?.email || 'تعریف نشده'}</span>
                    </div>
                    {user?.phone && (
                      <div className="flex items-center justify-between py-3 border-b border-gray-100">
                        <span className="text-gray-600">شماره تلفن</span>
                        <span className="font-medium text-gray-900">{user.phone}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between py-3 border-b border-gray-100">
                      <span className="text-gray-600">تاریخ عضویت</span>
                      <span className="font-medium text-gray-900">{user?.created_at ? formatDate(user.created_at) : 'نامشخص'}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">اطلاعات خانوادگی</h3>
                  <div className="space-y-4">
                    {user?.people ? (
                      <>
                        {user.people.birth_date && (
                          <div className="flex items-center justify-between py-3 border-b border-gray-100">
                            <span className="text-gray-600">تاریخ تولد</span>
                            <span className="font-medium text-gray-900">{formatDate(user.people.birth_date)}</span>
                          </div>
                        )}
                        {user.people.job && (
                          <div className="flex items-center justify-between py-3 border-b border-gray-100">
                            <span className="text-gray-600">شغل</span>
                            <span className="font-medium text-gray-900">{user.people.job}</span>
                          </div>
                        )}
                        {user.people.country && (
                          <div className="flex items-center justify-between py-3 border-b border-gray-100">
                            <span className="text-gray-600">محل سکونت</span>
                            <span className="font-medium text-gray-900">{user.people.city ? `${user.people.city}, ${user.people.country}` : user.people.country}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between py-3 border-b border-gray-100">
                          <span className="text-gray-600">وضعیت پروفایل</span>
                          <span className="font-medium text-gray-900">{user.people.profile_completed ? 'تکمیل شده' : 'ناقص'}</span>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        <p className="text-gray-600">پروفایل خانوادگی ایجاد نشده است</p>
                        <button
                          onClick={() => router.push('/dashboard/family')}
                          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                        >
                          ایجاد پروفایل خانوادگی
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'photos' && (
          <div className="space-y-8">
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">گالری عکس‌ها</h2>
                {user?.people && (
                  <button
                    onClick={() => setShowPhotoUpload(true)}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
                  >
                    <svg className="w-4 h-4 inline-block ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    افزودن عکس
                  </button>
                )}
              </div>

              {user?.people?.photos && user.people.photos.length > 0 ? (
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
                      <button
                        onClick={() => handleDeletePhoto(photo.id)}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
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
                  <p className="text-gray-600 mb-4">هنوز عکسی اضافه نشده است</p>
                  {user?.people ? (
                    <button
                      onClick={() => setShowPhotoUpload(true)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                    >
                      افزودن اولین عکس
                    </button>
                  ) : (
                    <p className="text-sm text-gray-500">ابتدا پروفایل خانوادگی ایجاد کنید</p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-6">تنظیمات حساب کاربری</h2>
              
              <form onSubmit={handleSave} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">نام</label>
                    {editing ? (
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm({...form, name: e.target.value})}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="نام شما"
                        required
                      />
                    ) : (
                      <p className="text-gray-900 font-medium py-3">{user?.name || 'تعریف نشده'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">نام خانوادگی</label>
                    {editing ? (
                      <input
                        type="text"
                        value={form.last_name}
                        onChange={(e) => setForm({...form, last_name: e.target.value})}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="نام خانوادگی شما"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium py-3">{user?.last_name || 'تعریف نشده'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">ایمیل</label>
                    {editing ? (
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({...form, email: e.target.value})}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="your@example.com"
                        required
                      />
                    ) : (
                      <p className="text-gray-900 font-medium py-3">{user?.email || 'تعریف نشده'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">شماره تلفن</label>
                    {editing ? (
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({...form, phone: e.target.value})}
                        className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                        placeholder="09123456789"
                      />
                    ) : (
                      <p className="text-gray-900 font-medium py-3">{user?.phone || 'تعریف نشده'}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-3 pt-4">
                  {editing ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50"
                      >
                        انصراف
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium disabled:opacity-50"
                      >
                        {loading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setEditing(true)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
                    >
                      ویرایش اطلاعات
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* Photo Upload Modal */}
      {showPhotoUpload && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={() => setShowPhotoUpload(false)}></div>
            <div className="inline-block w-full max-w-md p-6 my-8 overflow-hidden text-right align-middle transition-all transform bg-white shadow-xl rounded-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium leading-6 text-gray-900">افزودن عکس جدید</h3>
                <button
                  onClick={() => setShowPhotoUpload(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">انتخاب عکس</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                  {selectedFile && (
                    <p className="text-sm text-gray-600 mt-2">فایل انتخاب شده: {selectedFile.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">توضیحات (اختیاری)</label>
                  <textarea
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    placeholder="توضیحات عکس"
                    rows={3}
                    className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowPhotoUpload(false)}
                    className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50"
                  >
                    انصراف
                  </button>
                  <button
                    onClick={handlePhotoUpload}
                    disabled={!selectedFile || uploading}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium disabled:opacity-50"
                  >
                    {uploading ? 'در حال آپلود...' : 'آپلود عکس'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
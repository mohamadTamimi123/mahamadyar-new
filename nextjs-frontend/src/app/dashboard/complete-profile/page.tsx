"use client";

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://72.60.81.203:5000';

interface Person {
  id: number;
  name: string;
  last_name?: string;
  father?: { name: string };
  registration_code?: string;
}

export default function CompleteProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const personId = searchParams.get('id');
  
  const [person, setPerson] = useState<Person | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    birth_date: '',
    birth_place: '',
    job: '',
    current_location: '',
    profile_photo: '',
    spouse_name: '',
    spouse_last_name: '',
    is_deceased: false,
    death_date: ''
  });

  useEffect(() => {
    if (personId) {
      loadPerson();
    } else {
      setError('شناسه شخص یافت نشد');
      setLoading(false);
    }
  }, [personId]);

  const loadPerson = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${apiBase}/people/${personId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('خطا در بارگیری اطلاعات شخص');
      }
      
      const data = await response.json();
      setPerson(data);
      
      // Pre-fill form with existing data
      setForm({
        birth_date: data.birth_date ? new Date(data.birth_date).toISOString().split('T')[0] : '',
        birth_place: data.birth_place || '',
        job: data.job || '',
        current_location: data.current_location || '',
        profile_photo: data.profile_photo || '',
        spouse_name: data.spouse?.name || '',
        spouse_last_name: data.spouse?.last_name || '',
        is_deceased: data.is_deceased || false,
        death_date: data.death_date ? new Date(data.death_date).toISOString().split('T')[0] : ''
      });
      
    } catch (err: any) {
      console.error('Error loading person:', err);
      setError(err.message || 'خطا در بارگیری اطلاعات شخص');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${apiBase}/people/${personId}/complete-profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          birth_date: form.birth_date || null,
          birth_place: form.birth_place || null,
          job: form.job || null,
          current_location: form.current_location || null,
          profile_photo: form.profile_photo || null,
          spouse_name: form.spouse_name || null,
          spouse_last_name: form.spouse_last_name || null,
          is_deceased: form.is_deceased,
          death_date: form.death_date || null
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'خطا در ذخیره اطلاعات');
      }
      
      setSuccess('پروفایل با موفقیت تکمیل شد');
      setTimeout(() => {
        router.push('/dashboard/family');
      }, 2000);
      
    } catch (err: any) {
      console.error('Error saving profile:', err);
      setError(err.message || 'خطا در ذخیره اطلاعات');
    } finally {
      setSaving(false);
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

  if (error && !person) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">خطا</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => router.push('/dashboard/family')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            بازگشت به خانواده
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">تکمیل پروفایل</h1>
        <p className="mt-1 text-sm text-gray-600">
          تکمیل اطلاعات پروفایل {person?.name} {person?.last_name}
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
          <p className="text-green-700 text-sm">{success}</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">اطلاعات پایه</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ تولد</label>
              <input
                type="date"
                value={form.birth_date}
                onChange={(e) => setForm({...form, birth_date: e.target.value})}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">محل تولد</label>
              <input
                type="text"
                value={form.birth_place}
                onChange={(e) => setForm({...form, birth_place: e.target.value})}
                placeholder="محل تولد"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">شغل</label>
              <input
                type="text"
                value={form.job}
                onChange={(e) => setForm({...form, job: e.target.value})}
                placeholder="شغل"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">محل سکونت فعلی</label>
              <input
                type="text"
                value={form.current_location}
                onChange={(e) => setForm({...form, current_location: e.target.value})}
                placeholder="محل سکونت فعلی"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Profile Photo */}
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">عکس پروفایل</h2>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">آدرس عکس</label>
            <input
              type="url"
              value={form.profile_photo}
              onChange={(e) => setForm({...form, profile_photo: e.target.value})}
              placeholder="https://example.com/photo.jpg"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
            {form.profile_photo && (
              <div className="mt-3">
                <img 
                  src={form.profile_photo} 
                  alt="Profile preview" 
                  className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Spouse Information */}
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">اطلاعات همسر</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">نام همسر</label>
              <input
                type="text"
                value={form.spouse_name}
                onChange={(e) => setForm({...form, spouse_name: e.target.value})}
                placeholder="نام همسر"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">نام خانوادگی همسر</label>
              <input
                type="text"
                value={form.spouse_last_name}
                onChange={(e) => setForm({...form, spouse_last_name: e.target.value})}
                placeholder="نام خانوادگی همسر"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* Death Information */}
        <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">اطلاعات وفات</h2>
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="is_deceased"
                checked={form.is_deceased}
                onChange={(e) => setForm({...form, is_deceased: e.target.checked, death_date: e.target.checked ? form.death_date : ''})}
                className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
              />
              <label htmlFor="is_deceased" className="mr-2 block text-sm text-gray-700">
                متوفی
              </label>
            </div>
            {form.is_deceased && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">تاریخ وفات</label>
                <input
                  type="date"
                  value={form.death_date}
                  onChange={(e) => setForm({...form, death_date: e.target.value})}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            )}
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex items-center justify-end space-x-3">
          <button
            type="button"
            onClick={() => router.push('/dashboard/family')}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'در حال ذخیره...' : 'ذخیره پروفایل'}
          </button>
        </div>
      </form>
    </div>
  );
}

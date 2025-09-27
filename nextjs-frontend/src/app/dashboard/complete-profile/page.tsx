"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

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

  // Image crop states
  const [imgSrc, setImgSrc] = useState('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [croppedImageUrl, setCroppedImageUrl] = useState('');
  const imgRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  
  // Tab state
  const [activeTab, setActiveTab] = useState('photo');

  useEffect(() => {
    if (personId) {
      loadPerson();
    } else {
      setError('شناسه شخص یافت نشد');
      setLoading(false);
    }
  }, [personId]);

  // Image crop functions
  const onSelectFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined);
      const reader = new FileReader();
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    const cropSize = Math.min(width, height) * 0.8;
    setCrop({
      unit: 'px',
      x: (width - cropSize) / 2,
      y: (height - cropSize) / 2,
      width: cropSize,
      height: cropSize,
    });
  };

  const onCropComplete = (crop: PixelCrop) => {
    setCompletedCrop(crop);
  };

  const generateDownload = (canvas: HTMLCanvasElement, crop: PixelCrop) => {
    if (!crop || !canvas) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    const scaleX = imgRef.current?.naturalWidth! / imgRef.current?.offsetWidth!;
    const scaleY = imgRef.current?.naturalHeight! / imgRef.current?.offsetHeight!;

    canvas.width = crop.width;
    canvas.height = crop.height;

    ctx.drawImage(
      imgRef.current!,
      crop.x * scaleX,
      crop.y * scaleY,
      crop.width * scaleX,
      crop.height * scaleY,
      0,
      0,
      crop.width,
      crop.height
    );

    const croppedImageUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCroppedImageUrl(croppedImageUrl);
    setForm({ ...form, profile_photo: croppedImageUrl });
  };

  useEffect(() => {
    if (completedCrop && previewCanvasRef.current && imgRef.current) {
      generateDownload(previewCanvasRef.current, completedCrop);
    }
  }, [completedCrop]);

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
      }, 1500);
      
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
            onClick={() => router.back()}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            بازگشت
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto w-full">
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

      {/* Tabs Navigation */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { 
                id: 'photo', 
                name: 'عکس پروفایل', 
                icon: (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                )
              },
              { 
                id: 'basic', 
                name: 'اطلاعات پایه', 
                icon: (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                )
              },
              { 
                id: 'spouse', 
                name: 'اطلاعات همسر', 
                icon: (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                )
              },
              { 
                id: 'death', 
                name: 'اطلاعات وفات', 
                icon: (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )
              }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 px-4 border-b-2 font-medium text-sm flex items-center space-x-2 transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 bg-blue-50'
                    : 'border-transparent text-gray-600 hover:text-gray-800 hover:border-gray-300 hover:bg-gray-50'
                }`}
              >
                <span className={`transition-colors duration-200 ${
                  activeTab === tab.id ? 'text-blue-600' : 'text-gray-500'
                }`}>
                  {tab.icon}
                </span>
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      <form id="profile-form" onSubmit={handleSubmit} className="w-full">

        {/* Profile Photo Tab */}
        {activeTab === 'photo' && (
          <div className="bg-white rounded-xl border p-6">
          <h2 className="text-lg font-semibold mb-4">عکس پروفایل</h2>
          <div className="space-y-4">
            {/* File Upload */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">انتخاب عکس</label>
              <div className="flex items-center space-x-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={onSelectFile}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              
              </div>
            </div>

            {/* Image Crop Area */}
            {imgSrc && (
              <div className="space-y-4">
                <div className="flex justify-center overflow-hidden">
                  <ReactCrop
                    crop={crop}
                    onChange={(_, percentCrop) => setCrop(percentCrop)}
                    onComplete={onCropComplete}
                    aspect={1}
                    circularCrop
                  >
                    <img
                      ref={imgRef}
                      alt="Crop me"
                      src={imgSrc}
                      onLoad={onImageLoad}
                      className="max-w-full max-h-80 w-auto h-auto"
                    />
                  </ReactCrop>
                </div>

                {/* Preview */}
                {croppedImageUrl && (
                  <div className="flex flex-col items-center space-y-4">
                    <label className="text-sm font-medium text-gray-700">پیش‌نمایش:</label>
                    <div className="relative">
                      <img
                        src={croppedImageUrl}
                        alt="Cropped preview"
                        className="w-32 h-32 rounded-full object-cover border-4 border-indigo-200"
                      />
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    </div>
                    
                    {/* Submit Photo Button */}
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          setSaving(true);
                          setError(null);
                          
                          const token = localStorage.getItem('token');
                          
                          const response = await fetch(`${apiBase}/people/${personId}/complete-profile`, {
                            method: 'PUT',
                            headers: {
                              'Authorization': `Bearer ${token}`,
                              'Content-Type': 'application/json'
                            },
                            body: JSON.stringify({
                              profile_photo: croppedImageUrl
                            })
                          });
                          
                          if (!response.ok) {
                            const errorData = await response.json();
                            throw new Error(errorData.message || 'خطا در ذخیره عکس');
                          }
                          
                          setForm({...form, profile_photo: croppedImageUrl});
                          setImgSrc('');
                          setCrop(undefined);
                          setCompletedCrop(undefined);
                          setCroppedImageUrl('');
                          setSuccess('عکس پروفایل با موفقیت ذخیره شد');
                          
                        } catch (err: any) {
                          console.error('Error saving photo:', err);
                          setError(err.message || 'خطا در ذخیره عکس');
                        } finally {
                          setSaving(false);
                        }
                      }}
                      disabled={saving}
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg className="w-4 h-4 inline-block ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                      </svg>
                      {saving ? 'در حال ذخیره...' : 'تایید و ذخیره عکس'}
                    </button>
                  </div>
                )}

                {/* Hidden Canvas */}
                <canvas
                  ref={previewCanvasRef}
                  style={{ display: 'none' }}
                />
              </div>
            )}

            {/* Current Photo Display */}
            {!imgSrc && form.profile_photo && (
              <div className="flex flex-col items-center space-y-4">
                <label className="text-sm font-medium text-gray-700">عکس فعلی:</label>
                <div className="relative">
                  <img 
                    src={form.profile_photo} 
                    alt="Current profile" 
                    className="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        setSaving(true);
                        setError(null);
                        
                        const token = localStorage.getItem('token');
                        
                        const response = await fetch(`${apiBase}/people/${personId}/complete-profile`, {
                          method: 'PUT',
                          headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                          },
                          body: JSON.stringify({
                            profile_photo: null
                          })
                        });
                        
                        if (!response.ok) {
                          const errorData = await response.json();
                          throw new Error(errorData.message || 'خطا در حذف عکس');
                        }
                        
                        setForm({...form, profile_photo: ''});
                        setSuccess('عکس پروفایل حذف شد');
                        
                      } catch (err: any) {
                        console.error('Error deleting photo:', err);
                        setError(err.message || 'خطا در حذف عکس');
                      } finally {
                        setSaving(false);
                      }
                    }}
                    disabled={saving}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition-colors disabled:opacity-50"
                    title="حذف عکس"
                  >
                    <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                
                <button
                  type="button"
                  onClick={() => {
                    setImgSrc('');
                    setCrop(undefined);
                    setCompletedCrop(undefined);
                    setCroppedImageUrl('');
                  }}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-colors"
                >
                  <svg className="w-4 h-4 inline-block ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  تغییر عکس
                </button>
              </div>
            )}

            {/* Manual URL Input - Hidden */}
            <div style={{ display: 'none' }}>
              <label className="block text-sm font-medium text-gray-700 mb-1">یا آدرس عکس</label>
              <input
                type="url"
                value={form.profile_photo}
                onChange={(e) => setForm({...form, profile_photo: e.target.value})}
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
            </div>

          </div>
        </div>
        )}

        {/* Basic Information Tab */}
        {activeTab === 'basic' && (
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
        )}

        {/* Spouse Information Tab */}
        {activeTab === 'spouse' && (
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
        )}

        {/* Death Information Tab */}
        {activeTab === 'death' && (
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
        )}

      </form>

      {/* Submit Buttons */}
      <div className="flex items-center justify-end space-x-3 mt-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
        >
          انصراف
        </button>
        <button
          type="submit"
          form="profile-form"
          disabled={saving}
          className="px-6 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50"
        >
          {saving ? 'در حال ذخیره...' : 'ذخیره پروفایل'}
        </button>
      </div>
    </div>
  );
}

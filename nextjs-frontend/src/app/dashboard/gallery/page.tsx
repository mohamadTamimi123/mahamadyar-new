"use client";

import { useEffect, useState } from 'react';

type Photo = {
  id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  file_size: number;
  description?: string;
  caption?: string;
  is_profile_picture: boolean;
  is_active: boolean;
  is_public: boolean;
  user_id: number;
  people_id?: number;
  created_at: string;
  updated_at: string;
};

export default function GalleryPage() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [snack, setSnack] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [viewMode, setViewMode] = useState<'all' | 'public' | 'private'>('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadData, setUploadData] = useState({
    description: '',
    is_public: false,
    is_profile_picture: false
  });

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

  async function loadPhotos() {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('لطفاً ابتدا وارد شوید');
      }

      const res = await fetch(`${apiBase}/photos/gallery`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error('احراز هویت ناموفق - لطفاً مجدداً وارد شوید');
        }
        throw new Error('خطا در بارگیری عکس‌ها');
      }

      const data = await res.json();
      setPhotos(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setSnack({ type: 'error', message: e.message || 'خطا در بارگیری عکس‌ها' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  async function uploadPhoto() {
    if (!selectedFile) {
      setSnack({ type: 'error', message: 'لطفاً فایلی انتخاب کنید' });
      setTimeout(() => setSnack(null), 3000);
      return;
    }

    try {
      setUploading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('لطفاً ابتدا وارد شوید');
      }

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('description', uploadData.description);
      formData.append('is_public', uploadData.is_public.toString());
      formData.append('is_profile_picture', uploadData.is_profile_picture.toString());

      const res = await fetch(`${apiBase}/photos/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!res.ok) {
        throw new Error('خطا در آپلود عکس');
      }

      setSnack({ type: 'success', message: 'عکس با موفقیت آپلود شد' });
      setTimeout(() => setSnack(null), 3000);
      setShowUploadModal(false);
      setSelectedFile(null);
      setUploadData({ description: '', is_public: false, is_profile_picture: false });
      loadPhotos();
    } catch (e: any) {
      setSnack({ type: 'error', message: e.message || 'خطا در آپلود عکس' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setUploading(false);
    }
  }

  async function deletePhoto(photoId: number) {
    if (!confirm('آیا مطمئن هستید که می‌خواهید این عکس را حذف کنید؟')) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('لطفاً ابتدا وارد شوید');
      }

      const res = await fetch(`${apiBase}/photos/${photoId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!res.ok) throw new Error('خطا در حذف عکس');
      
      setSnack({ type: 'success', message: 'عکس حذف شد' });
      setTimeout(() => setSnack(null), 3000);
      loadPhotos();
    } catch (e: any) {
      setSnack({ type: 'error', message: e.message || 'خطا در حذف عکس' });
      setTimeout(() => setSnack(null), 3000);
    }
  }

  async function togglePublic(photoId: number, isPublic: boolean) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('لطفاً ابتدا وارد شوید');
      }

      const res = await fetch(`${apiBase}/photos/${photoId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ is_public: !isPublic })
      });

      if (!res.ok) throw new Error('خطا در تغییر وضعیت عکس');
      
      setSnack({ type: 'success', message: isPublic ? 'عکس خصوصی شد' : 'عکس عمومی شد' });
      setTimeout(() => setSnack(null), 3000);
      loadPhotos();
    } catch (e: any) {
      setSnack({ type: 'error', message: e.message || 'خطا در تغییر وضعیت عکس' });
      setTimeout(() => setSnack(null), 3000);
    }
  }

  useEffect(() => {
    loadPhotos();
  }, []);

  const filteredPhotos = photos.filter(photo => {
    switch (viewMode) {
      case 'public':
        return photo.is_public;
      case 'private':
        return !photo.is_public;
      default:
        return true;
    }
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fa-IR');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-2xl font-bold">گالری عکس‌ها</h1>
            <p className="text-purple-100">مدیریت و مشاهده عکس‌های شخصی</p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 rounded-lg bg-white/20 px-4 py-2 text-white hover:bg-white/30 transition-colors"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            آپلود عکس
          </button>
        </div>
      </div>

      {/* View Mode Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setViewMode('all')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            viewMode === 'all' 
              ? 'bg-purple-600 text-white' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          همه عکس‌ها ({photos.length})
        </button>
        <button
          onClick={() => setViewMode('public')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            viewMode === 'public' 
              ? 'bg-purple-600 text-white' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          عمومی ({photos.filter(p => p.is_public).length})
        </button>
        <button
          onClick={() => setViewMode('private')}
          className={`px-4 py-2 rounded-lg transition-colors ${
            viewMode === 'private' 
              ? 'bg-purple-600 text-white' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          خصوصی ({photos.filter(p => !p.is_public).length})
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      )}

      {/* Photos Grid */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredPhotos.map((photo) => (
            <div key={photo.id} className="bg-white rounded-xl shadow-sm border overflow-hidden">
              <div className="aspect-square bg-gray-100 relative">
                <img
                  src={`${apiBase}/photos/file/${photo.id}`}
                  alt={photo.description || photo.original_name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTQgMTZMMTAgMTBMMTQgMTRMMjAgOFYyMEg0VjE2WiIgc3Ryb2tlPSIjOTk5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8Y2lyY2xlIGN4PSIxMiIgY3k9IjgiIHI9IjIiIHN0cm9rZT0iIzk5OSIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjwvc3ZnPgo=';
                  }}
                />
                {photo.is_profile_picture && (
                  <div className="absolute top-2 left-2 bg-blue-500 text-white px-2 py-1 rounded text-xs">
                    عکس پروفایل
                  </div>
                )}
                <div className="absolute top-2 right-2">
                  <div className={`w-3 h-3 rounded-full ${photo.is_public ? 'bg-green-500' : 'bg-red-500'}`}></div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-medium text-gray-900 truncate">
                  {photo.description || photo.original_name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {formatFileSize(photo.file_size)}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {formatDate(photo.created_at)}
                </p>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => togglePublic(photo.id, photo.is_public)}
                    className={`text-xs px-2 py-1 rounded ${
                      photo.is_public 
                        ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {photo.is_public ? 'خصوصی کن' : 'عمومی کن'}
                  </button>
                  <button
                    onClick={() => deletePhoto(photo.id)}
                    className="text-xs px-2 py-1 rounded bg-red-100 text-red-700 hover:bg-red-200"
                  >
                    حذف
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredPhotos.length === 0 && (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">هیچ عکسی یافت نشد</h3>
          <p className="mt-1 text-sm text-gray-500">
            {viewMode === 'all' 
              ? 'هنوز هیچ عکسی آپلود نکرده‌اید' 
              : viewMode === 'public' 
                ? 'هیچ عکس عمومی‌ای ندارید' 
                : 'هیچ عکس خصوصی‌ای ندارید'
            }
          </p>
          <div className="mt-6">
            <button
              onClick={() => setShowUploadModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700"
            >
              <svg className="-ml-1 mr-2 h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              آپلود اولین عکس
            </button>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-bold mb-4">آپلود عکس جدید</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  انتخاب فایل
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  توضیحات (اختیاری)
                </label>
                <textarea
                  value={uploadData.description}
                  onChange={(e) => setUploadData({...uploadData, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={uploadData.is_public}
                    onChange={(e) => setUploadData({...uploadData, is_public: e.target.checked})}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">عکس عمومی (قابل مشاهده برای همه)</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={uploadData.is_profile_picture}
                    onChange={(e) => setUploadData({...uploadData, is_profile_picture: e.target.checked})}
                    className="rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                  />
                  <span className="ml-2 text-sm text-gray-700">تنظیم به عنوان عکس پروفایل</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowUploadModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                انصراف
              </button>
              <button
                onClick={uploadPhoto}
                disabled={uploading || !selectedFile}
                className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
              >
                {uploading ? 'در حال آپلود...' : 'آپلود'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Snackbar */}
      {snack && (
        <div className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg z-50 ${
          snack.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
        }`}>
          {snack.message}
        </div>
      )}
    </div>
  );
}

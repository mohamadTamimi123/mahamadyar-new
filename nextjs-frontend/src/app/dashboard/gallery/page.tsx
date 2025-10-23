"use client";

import { useEffect, useState, useRef, useCallback } from 'react';
import ReactCrop, { Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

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
  const [imageBlobs, setImageBlobs] = useState<{ [key: number]: string }>({});

  // Crop functionality
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [imgSrc, setImgSrc] = useState('');
  const [showCropModal, setShowCropModal] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);

  const apiBase = (process.env.NEXT_PUBLIC_API_URL || 'http://72.60.81.203:5000').replace(/\/$/, '');

  // Crop utility functions
  function onImageLoad(e: React.SyntheticEvent<HTMLImageElement>) {
    const { width, height } = e.currentTarget;
    const crop = centerCrop(
      makeAspectCrop(
        {
          unit: '%',
          width: 90,
        },
        1,
        width,
        height
      ),
      width,
      height
    );
    setCrop(crop);
  }

  function onSelectFile(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) {
      setCrop(undefined);
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImgSrc(reader.result?.toString() || '');
        setShowCropModal(true);
      });
      reader.readAsDataURL(e.target.files[0]);
    }
  }

  function getCroppedImg(
    image: HTMLImageElement,
    canvas: HTMLCanvasElement,
    crop: PixelCrop
  ): Promise<Blob | null> {
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('No 2d context');
    }

    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const pixelRatio = window.devicePixelRatio;

    canvas.width = Math.floor(crop.width * scaleX * pixelRatio);
    canvas.height = Math.floor(crop.height * scaleY * pixelRatio);

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.imageSmoothingQuality = 'high';

    ctx.drawImage(
      image,
      Math.floor(crop.x * scaleX),
      Math.floor(crop.y * scaleY),
      Math.floor(crop.width * scaleX),
      Math.floor(crop.height * scaleY),
      0,
      0,
      Math.floor(crop.width * scaleX),
      Math.floor(crop.height * scaleY)
    );

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          resolve(blob);
        },
        'image/jpeg',
        0.9
      );
    });
  }

  async function handleCropComplete() {
    if (!imgRef.current || !previewCanvasRef.current || !completedCrop) {
      return;
    }

    try {
      const croppedImageBlob = await getCroppedImg(
        imgRef.current,
        previewCanvasRef.current,
        completedCrop
      );

      if (croppedImageBlob) {
        const croppedFile = new File([croppedImageBlob], selectedFile?.name || 'cropped-image.jpg', {
          type: 'image/jpeg',
        });
        setSelectedFile(croppedFile);
        setShowCropModal(false);
        setShowUploadModal(true);
      }
    } catch (error) {
      console.error('Error cropping image:', error);
      setSnack({ type: 'error', message: 'خطا در برش عکس' });
      setTimeout(() => setSnack(null), 3000);
    }
  }

  async function loadImageBlob(photoId: number): Promise<string | null> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('لطفاً ابتدا وارد شوید');
      }

      const res = await fetch(`${apiBase}/photos/file/${photoId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        }
      });

      if (!res.ok) {
        throw new Error(`خطا در بارگیری عکس ${photoId}`);
      }

      const blob = await res.blob();
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error(`Error loading image ${photoId}:`, error);
      return null;
    }
  }

  async function loadPhotos() {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('لطفاً ابتدا وارد شوید');
      }

      console.log('Loading photos with token:', token);
      console.log('API Base URL:', apiBase);
      console.log('Full URL:', `${apiBase}/photos/gallery`);
      
      const res = await fetch(`${apiBase}/photos/gallery`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Gallery response status:', res.status);

      if (!res.ok) {
        if (res.status === 401) {
          throw new Error('احراز هویت ناموفق - لطفاً مجدداً وارد شوید');
        }
        throw new Error('خطا در بارگیری عکس‌ها');
      }

      const data = await res.json();
      console.log('Raw photo data from API:', data);
      
      // Filter out photos with invalid IDs
      const validPhotos = Array.isArray(data) 
        ? data.filter(photo => {
            const isValid = photo && typeof photo.id === 'number' && !isNaN(photo.id);
            if (!isValid) {
              console.warn('Invalid photo found:', photo);
            }
            return isValid;
          })
        : [];
      
      console.log('Valid photos after filtering:', validPhotos);
      setPhotos(validPhotos);

      // Load image blobs for each photo
      const blobPromises = validPhotos.map(async (photo) => {
        const blobUrl = await loadImageBlob(photo.id);
        if (blobUrl) {
          setImageBlobs(prev => ({ ...prev, [photo.id]: blobUrl }));
        }
      });

      await Promise.all(blobPromises);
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
    console.log('deletePhoto called with photoId:', photoId, 'type:', typeof photoId);
    
    if (!confirm('آیا مطمئن هستید که می‌خواهید این عکس را حذف کنید؟')) return;
    
    // Validate photo ID
    if (!photoId || isNaN(photoId)) {
      console.error('Invalid photo ID in deletePhoto:', photoId);
      setSnack({ type: 'error', message: 'شناسه عکس نامعتبر است' });
      setTimeout(() => setSnack(null), 3000);
      return;
    }
    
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
    console.log('togglePublic called with photoId:', photoId, 'type:', typeof photoId, 'isPublic:', isPublic);
    
    // Validate photo ID
    if (!photoId || isNaN(photoId)) {
      console.error('Invalid photo ID in togglePublic:', photoId);
      setSnack({ type: 'error', message: 'شناسه عکس نامعتبر است' });
      setTimeout(() => setSnack(null), 3000);
      return;
    }
    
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

  // Cleanup blob URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(imageBlobs).forEach(blobUrl => {
        URL.revokeObjectURL(blobUrl);
      });
    };
  }, [imageBlobs]);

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

    <div className="min-h-screen bg-gray-50">
         <div className="p-6">  

         <div className="space-y-6">
      {/* Header */}
      <div className=" rounded-2xl p-6 ">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">گالری عکس‌ها</h1>
            <p className="text-gray-500 mt-1">مدیریت و مشاهده عکس‌های شخصی</p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            آپلود عکس
          </button>
        </div>
      </div>

      {/* View Mode Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl bg-white rounded-2xl shadow-sm border border-gray-200 ">
        <button
          onClick={() => setViewMode('all')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            viewMode === 'all' 
              ? 'bg-white text-gray-900 shadow-sm' 
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          همه ({photos.length})
        </button>
        <button
          onClick={() => setViewMode('public')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            viewMode === 'public' 
              ? 'bg-white text-gray-900 shadow-sm' 
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          عمومی ({photos.filter(p => p.is_public).length})
        </button>
        <button
          onClick={() => setViewMode('private')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            viewMode === 'private' 
              ? 'bg-white text-gray-900 shadow-sm' 
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          خصوصی ({photos.filter(p => !p.is_public).length})
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-gray-300 border-t-gray-900"></div>
        </div>
      )}

      {/* Photos Grid */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 bg-white p-6 rounded-2xlbg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          {filteredPhotos.map((photo) => (
            <div key={photo.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow">
              <div className="aspect-square bg-gray-50 relative group">
                <img
                  src={imageBlobs[photo.id] || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTQgMTZMMTAgMTBMMTQgMTRMMjAgOFYyMEg0VjE2WiIgc3Ryb2tlPSIjOTk5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8Y2lyY2xlIGN4PSIxMiIgY3k9IjgiIHI9IjIiIHN0cm9rZT0iIzk5OSIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjwvc3ZnPgo='}
                  alt={photo.description || photo.original_name}
                  className="w-full h-full object-cover"
                  onLoad={() => console.log('Image loaded successfully:', photo.id)}
                  onError={(e) => {
                    console.error('Image load error for photo ID:', photo.id);
                    const target = e.target as HTMLImageElement;
                    target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTQgMTZMMTAgMTBMMTQgMTRMMjAgOFYyMEg0VjE2WiIgc3Ryb2tlPSIjOTk5IiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8Y2lyY2xlIGN4PSIxMiIgY3k9IjgiIHI9IjIiIHN0cm9rZT0iIzk5OSIgc3Ryb2tlLXdpZHRoPSIyIi8+Cjwvc3ZnPgo=';
                  }}
                />
                {photo.is_profile_picture && (
                  <div className="absolute top-3 left-3 bg-blue-600 text-white px-2 py-1 rounded-lg text-xs font-medium">
                    پروفایل
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <div className={`w-2 h-2 rounded-full ${photo.is_public ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                </div>
                {/* Action buttons overlay */}
                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="flex gap-2">
                    <button
                      onClick={() => togglePublic(photo.id, photo.is_public)}
                      className="bg-white text-gray-900 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors"
                    >
                      {photo.is_public ? 'خصوصی' : 'عمومی'}
                    </button>
                    <button
                      onClick={() => deletePhoto(photo.id)}
                      className="bg-red-500 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-600 transition-colors"
                    >
                      حذف
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-medium text-gray-900 truncate text-sm">
                  {photo.description || photo.original_name}
                </h3>
                <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                  <span>{formatFileSize(photo.file_size)}</span>
                  <span>{formatDate(photo.created_at)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredPhotos.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">هیچ عکسی یافت نشد</h3>
          <p className="text-gray-500 mb-6">
            {viewMode === 'all' 
              ? 'هنوز هیچ عکسی آپلود نکرده‌اید' 
              : viewMode === 'public' 
                ? 'هیچ عکس عمومی‌ای ندارید' 
                : 'هیچ عکس خصوصی‌ای ندارید'
            }
          </p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
          >
            آپلود اولین عکس
          </button>
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">آپلود عکس جدید</h2>
            
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  انتخاب فایل
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={onSelectFile}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  توضیحات (اختیاری)
                </label>
                <textarea
                  value={uploadData.description}
                  onChange={(e) => setUploadData({...uploadData, description: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent resize-none"
                  rows={3}
                  placeholder="توضیحات عکس..."
                />
              </div>

              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={uploadData.is_public}
                    onChange={(e) => setUploadData({...uploadData, is_public: e.target.checked})}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span className="ml-3 text-sm text-gray-700">عکس عمومی (قابل مشاهده برای همه)</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={uploadData.is_profile_picture}
                    onChange={(e) => setUploadData({...uploadData, is_profile_picture: e.target.checked})}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span className="ml-3 text-sm text-gray-700">تنظیم به عنوان عکس پروفایل</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={() => setShowUploadModal(false)}
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
              >
                انصراف
              </button>
              <button
                onClick={uploadPhoto}
                disabled={uploading || !selectedFile}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {uploading ? 'در حال آپلود...' : 'آپلود'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Crop Modal */}
      {showCropModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-2xl mx-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">برش عکس</h2>
            
            <div className="space-y-4">
              <div className="max-h-96 overflow-hidden rounded-xl">
                {imgSrc && (
                  <ReactCrop
                    crop={crop}
                    onChange={(_, percentCrop) => setCrop(percentCrop)}
                    onComplete={(c) => setCompletedCrop(c)}
                    aspect={1}
                    minWidth={100}
                    minHeight={100}
                  >
                    <img
                      ref={imgRef}
                      alt="Crop me"
                      src={imgSrc}
                      style={{ maxHeight: '400px', width: '100%' }}
                      onLoad={onImageLoad}
                    />
                  </ReactCrop>
                )}
              </div>
              
              <div className="text-sm text-gray-500 text-center">
                عکس را برش دهید و سپس ادامه دهید
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCropModal(false);
                  setImgSrc('');
                  setCrop(undefined);
                  setCompletedCrop(undefined);
                }}
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-50 transition-colors"
              >
                انصراف
              </button>
              <button
                onClick={handleCropComplete}
                disabled={!completedCrop}
                className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                ادامه
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden canvas for cropping */}
      <canvas
        ref={previewCanvasRef}
        style={{
          display: 'none',
        }}
      />

      {/* Snackbar */}
      {snack && (
        <div className={`fixed bottom-6 right-6 px-4 py-3 rounded-xl shadow-lg z-50 ${
          snack.type === 'success' ? 'bg-blue-600 text-white' : 'bg-red-500 text-white'
        }`}>
          {snack.message}
        </div>
      )}
    </div>



         </div>

      </div>

   
  );
}

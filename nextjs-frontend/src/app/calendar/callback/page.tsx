"use client";

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://72.60.81.203:5000';

export default function CalendarCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      try {
        const code = searchParams.get('code');
        const error = searchParams.get('error');

        if (error) {
          setStatus('error');
          setMessage('خطا در احراز هویت Google Calendar');
          return;
        }

        if (!code) {
          setStatus('error');
          setMessage('کد احراز هویت دریافت نشد');
          return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
          setStatus('error');
          setMessage('لطفاً ابتدا وارد حساب کاربری خود شوید');
          return;
        }

        const response = await fetch(`${apiBase}/calendar/auth`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ code })
        });

        if (response.ok) {
          setStatus('success');
          setMessage('Google Calendar با موفقیت متصل شد');
          
          // Redirect to calendar page after 2 seconds
          setTimeout(() => {
            router.push('/dashboard/calendar');
          }, 2000);
        } else {
          setStatus('error');
          setMessage('خطا در اتصال به Google Calendar');
        }
      } catch (err) {
        console.error('Calendar callback error:', err);
        setStatus('error');
        setMessage('خطا در پردازش درخواست');
      }
    };

    handleCallback();
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        {status === 'loading' && (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              در حال اتصال...
            </h2>
            <p className="text-gray-600">
              لطفاً صبر کنید تا Google Calendar متصل شود
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              اتصال موفق
            </h2>
            <p className="text-gray-600 mb-4">
              {message}
            </p>
            <p className="text-sm text-gray-500">
              در حال انتقال به صفحه تقویم...
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              خطا در اتصال
            </h2>
            <p className="text-gray-600 mb-4">
              {message}
            </p>
            <button
              onClick={() => router.push('/dashboard/calendar')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              بازگشت به تقویم
            </button>
          </>
        )}
      </div>
    </div>
  );
}

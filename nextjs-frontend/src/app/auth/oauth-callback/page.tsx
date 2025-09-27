"use client";

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function OAuthCallbackPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const handleOAuthCallback = async () => {
      try {
        // Get the current URL to extract OAuth response
        const currentUrl = window.location.href;
        const url = new URL(currentUrl);
        
        // Check if this is a Google or Apple callback
        const isGoogleCallback = url.pathname.includes('google');
        const isAppleCallback = url.pathname.includes('apple');
        
        if (!isGoogleCallback && !isAppleCallback) {
          setError('نوع OAuth نامعتبر است');
          setLoading(false);
          return;
        }

        // Extract token and user info from URL parameters or make a request to backend
        const token = searchParams.get('token');
        const userInfo = searchParams.get('user');
        
        if (token && userInfo) {
          // Store user info and token
          const user = JSON.parse(decodeURIComponent(userInfo));
          window.localStorage.setItem('app_user', JSON.stringify(user));
          window.localStorage.setItem('token', token);
          window.dispatchEvent(new Event('app_user:update'));
          
          // Redirect to dashboard
          router.replace('/dashboard');
        } else {
          // If no direct parameters, make a request to get user info
          const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5008';
          const response = await fetch(`${apiBase}/auth/oauth-success`, {
            method: 'GET',
            credentials: 'include',
          });
          
          if (response.ok) {
            const data = await response.json();
            window.localStorage.setItem('app_user', JSON.stringify(data.user));
            window.localStorage.setItem('token', data.token);
            window.dispatchEvent(new Event('app_user:update'));
            router.replace('/dashboard');
          } else {
            setError('خطا در تایید OAuth');
          }
        }
      } catch (err: any) {
        console.error('OAuth callback error:', err);
        setError('خطا در پردازش OAuth');
      } finally {
        setLoading(false);
      }
    };

    handleOAuthCallback();
  }, [router, searchParams]);

  if (loading) {
    return (
      <main className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">در حال پردازش ورود...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="text-center">
          <div className="text-red-600 text-4xl mb-4">❌</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">خطا در ورود</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => router.push('/auth/login')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
          >
            بازگشت به ورود
          </button>
        </div>
      </main>
    );
  }

  return null;
}

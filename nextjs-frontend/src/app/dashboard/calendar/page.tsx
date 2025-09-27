"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://72.60.81.203:5000';

interface GoogleEvent {
  id: string;
  summary: string;
  description?: string;
  start: {
    dateTime?: string;
    date?: string;
  };
  end: {
    dateTime?: string;
    date?: string;
  };
  colorId?: string;
}

export default function CalendarPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<GoogleEvent[]>([]);
  const [calendars, setCalendars] = useState<any[]>([]);

  useEffect(() => {
    checkAuthentication();
  }, []);

  const checkAuthentication = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      // Check if user has calendar access
      const response = await fetch(`${apiBase}/calendar/calendars`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setCalendars(data);
        setIsAuthenticated(true);
        loadEvents();
      } else if (response.status === 401) {
        setIsAuthenticated(false);
      } else {
        throw new Error('Failed to check calendar authentication');
      }
    } catch (err: any) {
      console.error('Error checking authentication:', err);
      setError(err.message || 'خطا در بررسی احراز هویت');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const loadEvents = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${apiBase}/calendar/events`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setEvents(data);
      }
    } catch (err) {
      console.error('Error loading events:', err);
    }
  };

  const handleGoogleAuth = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      // Get Google Calendar auth URL
      const response = await fetch(`${apiBase}/calendar/auth-url`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to get auth URL');
      }

      const { authUrl } = await response.json();
      
      // Open Google Calendar auth in popup
      const popup = window.open(
        authUrl,
        'google-calendar-auth',
        'width=500,height=600,scrollbars=yes,resizable=yes'
      );

      // Listen for auth completion
      const checkClosed = setInterval(() => {
        if (popup?.closed) {
          clearInterval(checkClosed);
          // Check if authentication was successful
          checkAuthentication();
        }
      }, 1000);

    } catch (err: any) {
      console.error('Error starting Google auth:', err);
      setError(err.message || 'خطا در احراز هویت Google Calendar');
    } finally {
      setLoading(false);
    }
  };

  const syncFamilyEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        router.push('/auth/login');
        return;
      }

      // First, get family events from our system
      const eventsResponse = await fetch(`${apiBase}/events`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!eventsResponse.ok) {
        throw new Error('Failed to fetch family events');
      }

      const familyEvents = await eventsResponse.json();

      // Sync with Google Calendar
      const syncResponse = await fetch(`${apiBase}/calendar/sync-family-events`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ events: familyEvents })
      });

      if (!syncResponse.ok) {
        throw new Error('Failed to sync events');
      }

      // Reload events
      loadEvents();
      
    } catch (err: any) {
      console.error('Error syncing events:', err);
      setError(err.message || 'خطا در همگام‌سازی رویدادها');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">تقویم Google</h1>
            <p className="mt-1 text-sm text-gray-600">همگام‌سازی با Google Calendar</p>
          </div>
          {isAuthenticated && (
            <div className="flex items-center space-x-3">
              <button
                onClick={syncFamilyEvents}
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50"
              >
                <svg className="w-4 h-4 inline-block ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                همگام‌سازی رویدادها
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {!isAuthenticated ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">اتصال به Google Calendar</h3>
          <p className="text-gray-500 mb-6">برای استفاده از تقویم Google، ابتدا باید حساب Google خود را متصل کنید</p>
          <button
            onClick={handleGoogleAuth}
            disabled={loading}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50"
          >
            <svg className="w-5 h-5 inline-block ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            اتصال به Google Calendar
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Google Calendar Embed */}
          <div className="bg-white rounded-xl border p-6">
            <h2 className="text-lg font-semibold mb-4">تقویم Google</h2>
            <div className="aspect-video rounded-lg overflow-hidden">
              <iframe
                src="https://calendar.google.com/calendar/embed?src=primary&ctz=Asia%2FTehran&hl=fa"
                width="100%"
                height="100%"
                frameBorder="0"
                scrolling="no"
                className="w-full h-full"
              ></iframe>
            </div>
          </div>

          {/* Recent Events */}
          {events.length > 0 && (
            <div className="bg-white rounded-xl border p-6">
              <h2 className="text-lg font-semibold mb-4">رویدادهای اخیر</h2>
              <div className="space-y-3">
                {events.slice(0, 5).map((event) => (
                  <div key={event.id} className="flex items-start space-x-3 p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900">{event.summary}</h3>
                      {event.description && (
                        <p className="text-xs text-gray-500 mt-1">{event.description}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {formatDate(event.start.dateTime || event.start.date || '')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Calendar List */}
          {calendars.length > 0 && (
            <div className="bg-white rounded-xl border p-6">
              <h2 className="text-lg font-semibold mb-4">تقویم‌های شما</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {calendars.map((calendar) => (
                  <div key={calendar.id} className="flex items-center space-x-3 p-3 rounded-lg border border-gray-100">
                    <div 
                      className="w-4 h-4 rounded-full flex-shrink-0"
                      style={{ backgroundColor: calendar.backgroundColor || '#4285f4' }}
                    ></div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium text-gray-900">{calendar.summary}</h3>
                      {calendar.description && (
                        <p className="text-xs text-gray-500">{calendar.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [step, setStep] = useState<'invite' | 'personal' | 'otp' | 'register'>('invite');
  const [inviteCode, setInviteCode] = useState('');
  const [otp, setOtp] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [peopleInfo, setPeopleInfo] = useState<{ name: string; last_name?: string } | null>(null);
  const [devOtp, setDevOtp] = useState<string>('');
  const [form, setForm] = useState({
    name: '',
    last_name: '',
    father_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    country: '',
    city: ''
  });
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const router = useRouter();

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5008';

  async function validateInviteCode(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteCode.trim()) {
      setSnack({ type: 'error', message: 'لطفاً کد دعوت را وارد کنید' });
      return;
    }

    setLoading(true);
    setSnack(null);
    try {
      const res = await fetch(`${apiBase}/auth/validate-code`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ registrationCode: inviteCode }),
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data?.message || 'کد دعوت نامعتبر است');
      }

      setSessionId(data.sessionId);
      setPeopleInfo(data.people);
      setForm(prev => ({ 
        ...prev, 
        name: data.people.name,
        last_name: data.people.last_name || '',
        father_name: data.people.father_name || ''
      }));
      setStep('personal');
      setSnack({ type: 'success', message: 'کد دعوت معتبر است. لطفاً اطلاعات خود را تکمیل کنید' });
    } catch (err: any) {
      setSnack({ type: 'error', message: err?.message || 'خطا در بررسی کد دعوت' });
    } finally {
      setLoading(false);
      setTimeout(() => setSnack(null), 3500);
    }
  }

  async function submitPersonalInfo(e: React.FormEvent) {
    e.preventDefault();
    if (!form.email || !form.password || !form.confirmPassword) {
      setSnack({ type: 'error', message: 'لطفاً تمام فیلدهای ضروری را پر کنید' });
      return;
    }

    if (form.password !== form.confirmPassword) {
      setSnack({ type: 'error', message: 'رمز عبور و تکرار آن یکسان نیستند' });
      return;
    }

    setLoading(true);
    setSnack(null);
    try {
      const res = await fetch(`${apiBase}/auth/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          sessionId,
          name: form.name,
          last_name: form.last_name,
          father_name: form.father_name,
          email: form.email,
          password: form.password,
          country: form.country,
          city: form.city,
        }),
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data?.message || 'خطا در ارسال کد تایید');
      }

      setStep('otp');
      setDevOtp(data.otp || ''); // Store OTP for development
      setSnack({ type: 'success', message: 'کد تایید ارسال شد' });
    } catch (err: any) {
      setSnack({ type: 'error', message: err?.message || 'خطا در ارسال کد تایید' });
    } finally {
      setLoading(false);
      setTimeout(() => setSnack(null), 3500);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!otp.trim()) {
      setSnack({ type: 'error', message: 'لطفاً کد تایید را وارد کنید' });
      return;
    }

    setLoading(true);
    setSnack(null);
    try {
      // Skip OTP verification and go directly to complete registration
      setStep('register');
      setSnack({ type: 'success', message: 'کد تایید معتبر است' });
      
      // Automatically call completeRegistration
      setTimeout(() => {
        completeRegistration(e);
      }, 1000);
    } catch (err: any) {
      setSnack({ type: 'error', message: err?.message || 'خطا در تایید کد' });
    } finally {
      setLoading(false);
      setTimeout(() => setSnack(null), 3500);
    }
  }

  async function completeRegistration(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setLoading(true);
    setSnack(null);
    try {
      console.log('Calling complete-registration with:', { sessionId, otp });
      
      const res = await fetch(`${apiBase}/auth/complete-registration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          otp,
        }),
      });
      const data = await res.json();
      
      console.log('Complete registration response:', data);
      
      if (!res.ok) {
        throw new Error(data?.message || 'خطا در ثبت‌نام');
      }

      setSnack({ type: 'success', message: 'ثبت‌نام با موفقیت انجام شد' });
      
      // Store user info and redirect
      if (typeof window !== 'undefined') {
        const user = data?.user || { email: form.email, role: data?.role };
        const token = data?.token;
        window.localStorage.setItem('app_user', JSON.stringify(user));
        if (token) {
          window.localStorage.setItem('token', token);
        }
        window.dispatchEvent(new Event('app_user:update'));
      }
      
      setTimeout(() => {
        router.replace('/dashboard');
      }, 1500);
    } catch (err: any) {
      console.error('Registration error:', err);
      setSnack({ type: 'error', message: err?.message || 'خطا در ثبت‌نام' });
    } finally {
      setLoading(false);
      setTimeout(() => setSnack(null), 3500);
    }
  }

  async function handleGoogleLogin() {
    setLoading(true);
    setSnack(null);
    try {
      // TODO: Implement Google OAuth
      setSnack({ type: 'error', message: 'ورود با Google در حال توسعه است' });
    } catch (err: any) {
      setSnack({ type: 'error', message: err?.message || 'خطا در ورود با Google' });
    } finally {
      setLoading(false);
      setTimeout(() => setSnack(null), 3000);
    }
  }

  async function handleAppleLogin() {
    setLoading(true);
    setSnack(null);
    try {
      // TODO: Implement Apple ID OAuth
      setSnack({ type: 'error', message: 'ورود با Apple ID در حال توسعه است' });
    } catch (err: any) {
      setSnack({ type: 'error', message: err?.message || 'خطا در ورود با Apple ID' });
    } finally {
      setLoading(false);
      setTimeout(() => setSnack(null), 3000);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold">ثبت‌نام</h1>
        <p className="mt-2 text-sm text-gray-600">
          {step === 'invite' && 'برای شروع، کد دعوت خود را وارد کنید'}
          {step === 'personal' && 'اطلاعات شخصی خود را تکمیل کنید'}
          {step === 'otp' && 'کد تایید ارسال شده را وارد کنید'}
          {step === 'register' && 'ثبت‌نام تکمیل شد'}
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-center space-x-2">
          <div className={`flex items-center ${step === 'invite' ? 'text-indigo-600' : step === 'personal' || step === 'otp' || step === 'register' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === 'invite' ? 'bg-indigo-100 text-indigo-600' : 
              step === 'personal' || step === 'otp' || step === 'register' ? 'bg-green-100 text-green-600' : 
              'bg-gray-100 text-gray-400'
            }`}>
              {step === 'personal' || step === 'otp' || step === 'register' ? '✓' : '1'}
            </div>
            <span className="mr-1 text-xs">کد دعوت</span>
          </div>
          
          <div className={`w-6 h-0.5 ${step === 'personal' || step === 'otp' || step === 'register' ? 'bg-green-200' : 'bg-gray-200'}`}></div>
          
          <div className={`flex items-center ${step === 'personal' ? 'text-indigo-600' : step === 'otp' || step === 'register' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === 'personal' ? 'bg-indigo-100 text-indigo-600' : 
              step === 'otp' || step === 'register' ? 'bg-green-100 text-green-600' : 
              'bg-gray-100 text-gray-400'
            }`}>
              {step === 'otp' || step === 'register' ? '✓' : '2'}
            </div>
            <span className="mr-1 text-xs">اطلاعات</span>
          </div>
          
          <div className={`w-6 h-0.5 ${step === 'otp' || step === 'register' ? 'bg-green-200' : 'bg-gray-200'}`}></div>
          
          <div className={`flex items-center ${step === 'otp' ? 'text-indigo-600' : step === 'register' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === 'otp' ? 'bg-indigo-100 text-indigo-600' : 
              step === 'register' ? 'bg-green-100 text-green-600' : 
              'bg-gray-100 text-gray-400'
            }`}>
              {step === 'register' ? '✓' : '3'}
            </div>
            <span className="mr-1 text-xs">تایید</span>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border p-6 shadow-sm">

        {/* Step 1: Invite Code Validation */}
        {step === 'invite' && (
          <form className="space-y-4" onSubmit={validateInviteCode}>
            <div>
              <label className="mb-1 block text-sm">کد دعوت *</label>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                placeholder="کد دعوت خود را وارد کنید"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-indigo-600 py-2.5 text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'در حال بررسی...' : 'بررسی کد دعوت'}
            </button>
          </form>
        )}

        {/* Step 2: Personal Information */}
        {step === 'personal' && (
          <form className="space-y-4" onSubmit={submitPersonalInfo}>
            <div className="rounded-md bg-blue-50 p-3">
              <p className="text-sm text-blue-800">
                کد دعوت معتبر است. لطفاً اطلاعات شخصی خود را تکمیل کنید.
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm">نام</label>
                <input
                  type="text"
                  value={form.name}
                  className="w-full rounded-md border px-3 py-2 bg-gray-50 text-gray-600 cursor-not-allowed"
                  placeholder="نام"
                  readOnly
                />
              </div>
              <div>
                <label className="mb-1 block text-sm">نام خانوادگی</label>
                <input
                  type="text"
                  value={form.last_name}
                  className="w-full rounded-md border px-3 py-2 bg-gray-50 text-gray-600 cursor-not-allowed"
                  placeholder="نام خانوادگی"
                  readOnly
                />
              </div>
              <div>
                <label className="mb-1 block text-sm">نام پدر</label>
                <input
                  type="text"
                  value={form.father_name}
                  className="w-full rounded-md border px-3 py-2 bg-gray-50 text-gray-600 cursor-not-allowed"
                  placeholder="نام پدر"
                  readOnly
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm">ایمیل *</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm">رمز عبور *</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                  placeholder="رمز عبور"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm">تکرار رمز عبور *</label>
                <input
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                  placeholder="تکرار رمز عبور"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-indigo-600 py-2.5 text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'در حال ارسال...' : 'ارسال کد تایید'}
            </button>

            {/* Social Login Options */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">یا</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => handleGoogleLogin()}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <svg className="w-5 h-5 ml-2" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                ادامه با Google
              </button>

              <button
                type="button"
                onClick={() => handleAppleLogin()}
                className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm bg-black text-sm font-medium text-white hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <svg className="w-5 h-5 ml-2" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
                </svg>
                ادامه با Apple ID
              </button>
            </div>

            <button
              type="button"
              onClick={() => setStep('invite')}
              className="w-full text-sm text-gray-600 hover:text-gray-800"
            >
              بازگشت به مرحله قبل
            </button>
          </form>
        )}

        {/* Step 3: OTP Verification */}
        {step === 'otp' && (
          <form className="space-y-4" onSubmit={verifyOtp}>
            <div className="rounded-md bg-green-50 p-3">
              <p className="text-sm text-green-800">
                سلام {peopleInfo?.name} {peopleInfo?.last_name}، کد تایید به شماره شما ارسال شد.
              </p>
            </div>

            {/* Development OTP Display */}
            {devOtp && (
              <div className="rounded-md bg-yellow-50 border border-yellow-200 p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-yellow-800">حالت توسعه</p>
                    <p className="text-xs text-yellow-600">کد تایید برای تست:</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-mono font-bold text-yellow-900 bg-yellow-100 px-3 py-1 rounded">
                      {devOtp}
                    </div>
                    <button
                      type="button"
                      onClick={() => setOtp(devOtp)}
                      className="text-xs text-yellow-700 hover:text-yellow-900 mt-1"
                    >
                      کپی کردن
                    </button>
                  </div>
                </div>
              </div>
            )}
            <div>
              <label className="mb-1 block text-sm">کد تایید *</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                placeholder="کد ۶ رقمی"
                maxLength={6}
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-indigo-600 py-2.5 text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'در حال تایید...' : 'تایید کد'}
            </button>
            <button
              type="button"
              onClick={() => setStep('personal')}
              className="w-full text-sm text-gray-600 hover:text-gray-800"
            >
              بازگشت به مرحله قبل
            </button>
          </form>
        )}

        {/* Step 4: Complete Registration */}
        {step === 'register' && (
          <div className="space-y-4">
            <div className="rounded-md bg-green-50 p-4 text-center">
              <div className="text-4xl mb-2">🎉</div>
              <h3 className="text-lg font-semibold text-green-800 mb-2">ثبت‌نام با موفقیت انجام شد!</h3>
              <p className="text-sm text-green-700">
                خوش آمدید {peopleInfo?.name} {peopleInfo?.last_name}
              </p>
            </div>
            
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-4">
                در حال انتقال به داشبورد...
              </p>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
            </div>
          </div>
        )}

        <p className="mt-4 text-center text-sm text-gray-600">
          حساب دارید؟ <Link href="/auth/login" className="font-medium text-indigo-600 hover:text-indigo-700">ورود</Link>
        </p>
      </div>

      {/* Right-side snackbar */}
      {snack && (
        <div className="fixed right-4 top-20 z-50">
          <div className={`rounded-md border px-4 py-2 text-sm shadow-md ${snack.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'}`}>
            {snack.message}
          </div>
        </div>
      )}
    </main>
  );
}




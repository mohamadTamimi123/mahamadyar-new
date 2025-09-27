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
      setForm(prev => ({ ...prev, name: data.people.name }));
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
    if (!form.name || !form.last_name || !form.father_name || !form.email || !form.password || !form.confirmPassword) {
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
      const res = await fetch(`${apiBase}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, otp }),
      });
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data?.message || 'کد تایید نامعتبر است');
      }

      setStep('register');
      setSnack({ type: 'success', message: 'کد تایید معتبر است' });
    } catch (err: any) {
      setSnack({ type: 'error', message: err?.message || 'خطا در تایید کد' });
    } finally {
      setLoading(false);
      setTimeout(() => setSnack(null), 3500);
    }
  }

  async function completeRegistration(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSnack(null);
    try {
      const res = await fetch(`${apiBase}/auth/complete-registration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          otp,
        }),
      });
      const data = await res.json();
      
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
      setSnack({ type: 'error', message: err?.message || 'خطا در ثبت‌نام' });
    } finally {
      setLoading(false);
      setTimeout(() => setSnack(null), 3500);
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
                <label className="mb-1 block text-sm">نام *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                  placeholder="نام"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm">نام خانوادگی *</label>
                <input
                  type="text"
                  value={form.last_name}
                  onChange={(e) => setForm(prev => ({ ...prev, last_name: e.target.value }))}
                  className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                  placeholder="نام خانوادگی"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm">نام پدر *</label>
                <input
                  type="text"
                  value={form.father_name}
                  onChange={(e) => setForm(prev => ({ ...prev, father_name: e.target.value }))}
                  className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                  placeholder="نام پدر"
                  required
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




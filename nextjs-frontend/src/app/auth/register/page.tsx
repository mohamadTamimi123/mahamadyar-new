"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterPage() {
  const [step, setStep] = useState<'invite' | 'otp' | 'register'>('invite');
  const [inviteCode, setInviteCode] = useState('');
  const [otp, setOtp] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [peopleInfo, setPeopleInfo] = useState<{ name: string; last_name?: string } | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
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
      setStep('otp');
      setSnack({ type: 'success', message: 'کد دعوت معتبر است. کد تایید ارسال شد' });
    } catch (err: any) {
      setSnack({ type: 'error', message: err?.message || 'خطا در بررسی کد دعوت' });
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
    if (!form.email || !form.password) {
      setSnack({ type: 'error', message: 'لطفاً تمام فیلدهای ضروری را پر کنید' });
      return;
    }

    setLoading(true);
    setSnack(null);
    try {
      const res = await fetch(`${apiBase}/auth/complete-registration`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId,
          email: form.email,
          password: form.password,
          country: form.country,
          city: form.city,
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
          {step === 'otp' && 'کد تایید ارسال شده را وارد کنید'}
          {step === 'register' && 'اطلاعات حساب کاربری خود را تکمیل کنید'}
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-center space-x-4">
          <div className={`flex items-center ${step === 'invite' ? 'text-indigo-600' : step === 'otp' || step === 'register' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === 'invite' ? 'bg-indigo-100 text-indigo-600' : 
              step === 'otp' || step === 'register' ? 'bg-green-100 text-green-600' : 
              'bg-gray-100 text-gray-400'
            }`}>
              {step === 'otp' || step === 'register' ? '✓' : '1'}
            </div>
            <span className="mr-2 text-sm">کد دعوت</span>
          </div>
          
          <div className={`w-8 h-0.5 ${step === 'otp' || step === 'register' ? 'bg-green-200' : 'bg-gray-200'}`}></div>
          
          <div className={`flex items-center ${step === 'otp' ? 'text-indigo-600' : step === 'register' ? 'text-green-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === 'otp' ? 'bg-indigo-100 text-indigo-600' : 
              step === 'register' ? 'bg-green-100 text-green-600' : 
              'bg-gray-100 text-gray-400'
            }`}>
              {step === 'register' ? '✓' : '2'}
            </div>
            <span className="mr-2 text-sm">تایید کد</span>
          </div>
          
          <div className={`w-8 h-0.5 ${step === 'register' ? 'bg-green-200' : 'bg-gray-200'}`}></div>
          
          <div className={`flex items-center ${step === 'register' ? 'text-indigo-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              step === 'register' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-100 text-gray-400'
            }`}>
              3
            </div>
            <span className="mr-2 text-sm">تکمیل</span>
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

        {/* Step 2: OTP Verification */}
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
              onClick={() => setStep('invite')}
              className="w-full text-sm text-gray-600 hover:text-gray-800"
            >
              بازگشت به مرحله قبل
            </button>
          </form>
        )}

        {/* Step 3: Complete Registration */}
        {step === 'register' && (
          <form className="space-y-4" onSubmit={completeRegistration}>
            <div className="rounded-md bg-blue-50 p-3">
              <p className="text-sm text-blue-800">
                اطلاعات {peopleInfo?.name} {peopleInfo?.last_name} تایید شد. لطفاً اطلاعات حساب کاربری را تکمیل کنید.
              </p>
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
            
            <div>
              <label className="mb-1 block text-sm">رمز عبور *</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm(prev => ({ ...prev, password: e.target.value }))}
                className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                placeholder="••••••••"
                required
              />
            </div>
            
            <div>
              <label className="mb-1 block text-sm">شماره تلفن</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                placeholder="09123456789"
              />
            </div>
            
            <div>
              <label className="mb-1 block text-sm">کشور</label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => setForm(prev => ({ ...prev, country: e.target.value }))}
                className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                placeholder="ایران"
              />
            </div>
            
            <div>
              <label className="mb-1 block text-sm">شهر</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm(prev => ({ ...prev, city: e.target.value }))}
                className="w-full rounded-md border px-3 py-2 outline-none ring-0 focus:border-indigo-400"
                placeholder="تهران"
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-indigo-600 py-2.5 text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'در حال ثبت‌نام...' : 'تکمیل ثبت‌نام'}
            </button>
            
            <button
              type="button"
              onClick={() => setStep('otp')}
              className="w-full text-sm text-gray-600 hover:text-gray-800"
            >
              بازگشت به مرحله قبل
            </button>
          </form>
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



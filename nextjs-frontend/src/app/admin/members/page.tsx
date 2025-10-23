"use client";

import { useEffect, useState } from 'react';

type Member = {
  id: number;
  name: string;
  last_name?: string | null;
  registration_code?: string | null;
  job?: string | null;
  current_location?: string | null;
  country?: string | null;
  city?: string | null;
  birth_date?: string | null;
  father?: { id: number; name: string; last_name?: string };
  spouse?: { id: number; name: string; last_name?: string };
  familyBranch?: {
    id: number;
    name: string;
    generation_level?: number;
    branch_color?: string;
  };
  profile_completed: boolean;
  createdAt: string;
};

type FamilyBranch = {
  id: number;
  name: string;
  description?: string;
  generation_level?: number;
  branch_color?: string;
  is_active: boolean;
  root_person_id?: number;
  parent_branch_id?: number;
};

export default function AdminMembersPage() {
  const [items, setItems] = useState<Member[]>([]);
  const [familyBranches, setFamilyBranches] = useState<FamilyBranch[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [countrySearch, setCountrySearch] = useState<string>('');
  const [citySearch, setCitySearch] = useState<string>('');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [fatherSearch, setFatherSearch] = useState<string>('');
  const [showFatherDropdown, setShowFatherDropdown] = useState(false);
  const [selectedFather, setSelectedFather] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [search, setSearch] = useState('');
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [form, setForm] = useState<{ name: string; last_name?: string; job?: string; country?: string; city?: string; father_id?: number; spouse_id?: number; current_location?: string; family_branch_id?: number }>({ name: '' });
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [showCreateBranch, setShowCreateBranch] = useState(false);
  const [newBranchForm, setNewBranchForm] = useState<{
    name: string;
    description?: string;
    generation_level?: number;
    branch_color?: string;
  }>({ name: '' });
  const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

  async function load() {
    setLoading(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch(`${apiBase}/people?with=family_branch,father,spouse`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!res.ok) throw new Error('خطا در بارگیری اعضا');
      const data = await res.json();
      console.log('Admin members data:', data);
      console.log('Family branch data for first member:', data[0]?.familyBranch);
      setItems(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setSnack({ type: 'error', message: e.message || 'خطا در بارگیری اعضا' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  async function loadCountries() {
    try {
      console.log('Loading countries from external API:', `${apiBase}/countries/api-list`);
      
      // Load countries from external API
      const res = await fetch(`${apiBase}/countries/api-list`);
      console.log('API response status:', res.status);
      
      if (res.ok) {
        const data = await res.json();
        console.log('API countries data:', data);
        setCountries(Array.isArray(data) ? data : []);
        return;
      }
      
      // If fails, set empty array
      console.log('Endpoint failed, setting empty array');
      setCountries([]);
    } catch (error) {
      console.error('Error loading countries:', error);
      setCountries([]);
    }
  }

  async function loadCities(countryName: string) {
    if (!countryName) {
      setCities([]);
      return;
    }
    try {
      const res = await fetch(`${apiBase}/countries/api-cities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ country: countryName })
      });
      const data = await res.json();
      setCities(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error loading cities:', error);
      setCities([]);
    }
  }

  async function loadFamilyBranches() {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch(`${apiBase}/family-branches`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (res.ok) {
        const data = await res.json();
        setFamilyBranches(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error loading family branches:', error);
      setFamilyBranches([]);
    }
  }

  async function handleCreateBranch() {
    if (!newBranchForm.name?.trim()) {
      setSnack({ type: 'error', message: 'نام شاخه الزامی است' });
      setTimeout(() => setSnack(null), 3000);
      return;
    }

    try {
      setLoading(true);
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      
      const res = await fetch(`${apiBase}/family-branches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(newBranchForm),
      });
      
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'خطا در ایجاد شاخه جدید');
      
      // Add new branch to the list
      setFamilyBranches([...familyBranches, data]);
      
      // Select the new branch
      setForm({ ...form, family_branch_id: data.id });
      
      // Reset form and close modal
      setNewBranchForm({ name: '' });
      setShowCreateBranch(false);
      
      setSnack({ type: 'success', message: 'شاخه با موفقیت ایجاد شد' });
      setTimeout(() => setSnack(null), 3000);
      
    } catch (error: any) {
      console.error('Error creating branch:', error);
      setSnack({ type: 'error', message: error.message || 'خطا در ایجاد شاخه جدید' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  function handleEditMember(member: Member) {
    setEditingMember(member);
    setForm({
      name: member.name,
      last_name: member.last_name || '',
      job: member.job || '',
      country: member.country || '',
      city: member.city || '',
      father_id: member.father?.id,
      spouse_id: member.spouse?.id,
      current_location: member.current_location || '',
      family_branch_id: member.familyBranch?.id
    });
    setSelectedCountry(member.country || '');
    setSelectedCity(member.city || '');
    setSelectedFather(member.father ? `${member.father.name} ${member.father.last_name || ''}`.trim() : '');
    setOpenEdit(true);
  }

  async function handleUpdateMember() {
    if (!editingMember || !form.name?.trim()) {
      setSnack({ type: 'error', message: 'نام الزامی است' });
      setTimeout(() => setSnack(null), 3000);
      return;
    }

    try {
      setLoading(true);
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      
      const res = await fetch(`${apiBase}/people/${editingMember.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'خطا در ویرایش عضو');
      
      setSnack({ type: 'success', message: 'عضو با موفقیت ویرایش شد' });
      setTimeout(() => setSnack(null), 3000);
      
      // Reset form and close modal
      setForm({ name: '' });
      setSelectedCountry('');
      setSelectedCity('');
      setSelectedFather('');
      setOpenEdit(false);
      setEditingMember(null);
      
      // Reload data
      await load();
      
    } catch (error: any) {
      console.error('Error updating member:', error);
      setSnack({ type: 'error', message: error.message || 'خطا در ویرایش عضو' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteMember(memberId: number) {
    if (!confirm('آیا از حذف این عضو اطمینان دارید؟')) {
      return;
    }

    try {
      setLoading(true);
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      
      const res = await fetch(`${apiBase}/people/${memberId}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || 'خطا در حذف عضو');
      }
      
      setSnack({ type: 'success', message: 'عضو با موفقیت حذف شد' });
      setTimeout(() => setSnack(null), 3000);
      
      // Reload data
      await load();
      
    } catch (error: any) {
      console.error('Error deleting member:', error);
      setSnack({ type: 'error', message: error.message || 'خطا در حذف عضو' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { 
    load(); 
    loadCountries();
    loadFamilyBranches();
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.country-dropdown') && !target.closest('.city-dropdown') && !target.closest('.father-dropdown')) {
        setShowCountryDropdown(false);
        setShowCityDropdown(false);
        setShowFatherDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredCountries = countries.filter((country) => {
    const name = typeof country === 'string' ? country : (country?.country || '').toString().toLowerCase();
    const q = countrySearch.trim().toLowerCase();
    return !q || name.includes(q);
  });

  const filteredCities = cities.filter((city) => {
    const name = (city || '').toString().toLowerCase();
    const q = citySearch.trim().toLowerCase();
    return !q || name.includes(q);
  });

  const filteredFathers = items.filter((person) => {
    const name = `${person.name} ${person.last_name || ''}`.trim().toLowerCase();
    const q = fatherSearch.trim().toLowerCase();
    return !q || name.includes(q);
  });

  const filtered = items.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const full = `${m.name || ''} ${m.last_name || ''}`.toLowerCase();
    return full.includes(q) || (m.registration_code || '').toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">اعضای خانواده</h1>
        <p className="text-emerald-100">مدیریت و مرور پروفایل اعضا</p>
      </div>

      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-80">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس نام یا کد ثبت‌نام..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
            <svg className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setOpenAdd(true)} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
              افزودن عضو
            </button>
            <button onClick={load} className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-emerald-700 hover:bg-gray-50">
            {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />}
            بازخوانی
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">عضو</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">نام پدر</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">تاریخ تولد</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">شغل</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">مکان</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">شاخه خانوادگی</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">کد ثبت‌نام</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">تکمیل پروفایل</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">تاریخ ایجاد</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center text-gray-500">در حال بارگیری...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center text-gray-500">عضوی یافت نشد</td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                          <span className="text-sm font-bold">{(m.name?.[0] || '؟').toUpperCase()}</span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{m.name} {m.last_name || ''}</div>
                          <div className="text-xs text-gray-500">{m.current_location || '—'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{m.father?.name || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {m.birth_date ? new Date(m.birth_date).toLocaleDateString('fa-IR') : '—'}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{m.job || '—'}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{m.city && m.country ? `${m.city}، ${m.country}` : (m.country || '—')}</td>
                    <td className="px-6 py-4">
                      {m.familyBranch ? (
                        <div className="flex items-center space-x-2">
                          {m.familyBranch.branch_color && (
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: m.familyBranch.branch_color }}
                            ></div>
                          )}
                          <span className="text-sm text-gray-700">
                            {m.familyBranch.name}
                            {m.familyBranch.generation_level && ` (نسل ${m.familyBranch.generation_level})`}
                          </span>
                        </div>
                      ) : (
                        <span className="text-gray-400 text-xs">بدون شاخه</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm ltr:font-mono">{m.registration_code || '—'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${m.profile_completed ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        {m.profile_completed ? 'کامل' : 'ناقص'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500">{new Date(m.createdAt).toLocaleDateString('fa-IR')}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleEditMember(m)}
                          className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="ویرایش"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button 
                          onClick={() => handleDeleteMember(m.id)}
                          className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg transition-colors"
                          title="حذف"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {snack && (
        <div className="fixed right-4 top-20 z-50">
          <div className={`rounded-lg border px-4 py-3 text-sm shadow-lg ${snack.type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-green-200 bg-green-50 text-green-700'}`}>{snack.message}</div>
        </div>
      )}

      {openAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">افزودن عضو جدید</h3>
              <button onClick={() => setOpenAdd(false)} className="rounded-md border px-2 py-1 text-sm">بستن</button>
            </div>
            <div className="space-y-4">
              {/* نام، نام خانوادگی و نام پدر */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">نام <span className="text-red-500">*</span></label>
                  <input 
                    value={form.name} 
                    onChange={(e) => setForm({ ...form, name: e.target.value })} 
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                    placeholder="نام" 
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">نام خانوادگی</label>
                  <input 
                    value={form.last_name || ''} 
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })} 
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                    placeholder="نام خانوادگی" 
                  />
                </div>
                <div className="father-dropdown relative">
                  <label className="mb-1 block text-sm font-medium text-gray-700">پدر</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowFatherDropdown(!showFatherDropdown)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      {selectedFather || 'انتخاب پدر'}
                    </button>
                    {showFatherDropdown && (
                      <div className="absolute top-full z-10 mt-1 w-full rounded-lg border border-gray-300 bg-white shadow-lg">
                        <div className="p-2">
                          <input
                            type="text"
                            value={fatherSearch}
                            onChange={(e) => setFatherSearch(e.target.value)}
                            placeholder="جستجوی پدر..."
                            className="w-full rounded border border-gray-200 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="max-h-48 overflow-y-auto">
                          {filteredFathers.length === 0 ? (
                            <div className="px-3 py-2 text-sm text-gray-500">پدری یافت نشد</div>
                          ) : (
                            filteredFathers.map((person) => (
                              <button
                                key={person.id}
                                type="button"
                                onClick={() => {
                                  setForm({ ...form, father_id: person.id });
                                  setSelectedFather(`${person.name} ${person.last_name || ''}`.trim());
                                  setShowFatherDropdown(false);
                                  setFatherSearch('');
                                }}
                                className="w-full px-3 py-2 text-right text-sm hover:bg-gray-100"
                              >
                                {person.name} {person.last_name || ''}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* شاخه خانوادگی و شغل */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium text-gray-700">شاخه خانوادگی</label>
                    <button
                      type="button"
                      onClick={() => setShowCreateBranch(true)}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                      + ایجاد شاخه جدید
                    </button>
                  </div>
                  <select 
                    value={form.family_branch_id || ''} 
                    onChange={(e) => setForm({ ...form, family_branch_id: e.target.value ? Number(e.target.value) : undefined })} 
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">انتخاب شاخه خانوادگی</option>
                    {familyBranches
                      .filter(branch => branch.is_active)
                      .map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}
                          {branch.generation_level && ` (نسل ${branch.generation_level})`}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">شغل</label>
                  <input 
                    value={form.job || ''} 
                    onChange={(e) => setForm({ ...form, job: e.target.value })} 
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                    placeholder="شغل" 
                  />
                </div>
              </div>

              {/* کشور و شهر */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="country-dropdown relative">
                  <label className="mb-1 block text-sm font-medium text-gray-700">کشور</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      {selectedCountry || 'انتخاب کشور'}
                    </button>
                    {showCountryDropdown && (
                      <div className="absolute top-full z-10 mt-1 w-full rounded-lg border border-gray-300 bg-white shadow-lg">
                        <div className="p-2">
                          <input
                            type="text"
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            placeholder="جستجوی کشور..."
                            className="w-full rounded border border-gray-200 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="max-h-48 overflow-y-auto">
                          {filteredCountries.length === 0 ? (
                            <div className="px-3 py-2 text-sm text-gray-500">کشوری یافت نشد</div>
                          ) : (
                            filteredCountries.map((country, index) => {
                              const countryName = typeof country === 'string' ? country : country.country;
                              return (
                                <button
                                  key={index}
                                  type="button"
                                  onClick={() => {
                                    setForm({ ...form, country: countryName, city: undefined });
                                    setSelectedCountry(countryName);
                                    setSelectedCity('');
                                    setShowCountryDropdown(false);
                                    setCountrySearch('');
                                    setCitySearch('');
                                    loadCities(countryName);
                                  }}
                                  className="w-full px-3 py-2 text-right text-sm hover:bg-gray-100"
                                >
                                  {countryName}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="city-dropdown relative">
                  <label className="mb-1 block text-sm font-medium text-gray-700">شهر</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowCityDropdown(!showCityDropdown)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      disabled={!form.country}
                    >
                      {selectedCity || 'انتخاب شهر'}
                    </button>
                    {showCityDropdown && form.country && (
                      <div className="absolute top-full z-10 mt-1 w-full rounded-lg border border-gray-300 bg-white shadow-lg">
                        <div className="p-2">
                          <input
                            type="text"
                            value={citySearch}
                            onChange={(e) => setCitySearch(e.target.value)}
                            placeholder="جستجوی شهر..."
                            className="w-full rounded border border-gray-200 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="max-h-48 overflow-y-auto">
                          {filteredCities.length === 0 ? (
                            <div className="px-3 py-2 text-sm text-gray-500">شهری یافت نشد</div>
                          ) : (
                            filteredCities.map((city, index) => (
                              <button
                                key={index}
                                type="button"
                                onClick={() => {
                                  setForm({ ...form, city: city });
                                  setSelectedCity(city);
                                  setShowCityDropdown(false);
                                  setCitySearch('');
                                }}
                                className="w-full px-3 py-2 text-right text-sm hover:bg-gray-100"
                              >
                                {city}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button onClick={() => setOpenAdd(false)} className="rounded-md border px-3 py-2 text-sm">انصراف</button>
              <button
                onClick={async () => {
                  if (!form.name?.trim()) {
                    setSnack({ type: 'error', message: 'نام الزامی است' });
                    setTimeout(() => setSnack(null), 2500);
                    return;
                  }
                  try {
                    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
                    const res = await fetch(`${apiBase}/people`, {
                      method: 'POST',
                      headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { Authorization: `Bearer ${token}` } : {}),
                      },
                      body: JSON.stringify(form),
                    });
                    const data = await res.json().catch(() => ({}));
                    if (!res.ok) throw new Error(data?.message || 'خطا در ایجاد عضو');
                    setSnack({ type: 'success', message: 'عضو با موفقیت اضافه شد' });
                    setTimeout(() => setSnack(null), 2500);
                    setOpenAdd(false);
                    setForm({ name: '' });
                    setSelectedCountry('');
                    setSelectedCity('');
                    setSelectedFather('');
                    load();
                  } catch (e: any) {
                    setSnack({ type: 'error', message: e.message || 'خطا در ایجاد عضو' });
                    setTimeout(() => setSnack(null), 3000);
                  }
                }}
                className="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
              >
                ذخیره
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Branch Modal */}
      {showCreateBranch && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">ایجاد شاخه خانوادگی جدید</h3>
              <button onClick={() => setShowCreateBranch(false)} className="rounded-md border px-2 py-1 text-sm">بستن</button>
            </div>

            <hr />
            <br />
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">نام شاخه <span className="text-red-500">*</span></label>
                <input 
                  value={newBranchForm.name} 
                  onChange={(e) => setNewBranchForm({ ...newBranchForm, name: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="نام شاخه خانوادگی" 
                  required
                />
              </div>
              
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">توضیحات</label>
                <textarea 
                  value={newBranchForm.description || ''} 
                  onChange={(e) => setNewBranchForm({ ...newBranchForm, description: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="توضیحات شاخه خانوادگی"
                  rows={3}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">سطح نسل</label>
                <input 
                  type="number"
                  value={newBranchForm.generation_level || ''} 
                  onChange={(e) => setNewBranchForm({ ...newBranchForm, generation_level: e.target.value ? Number(e.target.value) : undefined })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="سطح نسل (اختیاری)"
                  min="1"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">رنگ شاخه</label>
                <input 
                  type="color"
                  value={newBranchForm.branch_color || '#6366f1'} 
                  onChange={(e) => setNewBranchForm({ ...newBranchForm, branch_color: e.target.value })} 
                  className="w-full h-10 rounded-lg border border-gray-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                />
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button onClick={() => setShowCreateBranch(false)} className="rounded-md border px-3 py-2 text-sm">انصراف</button>
              <button
                onClick={handleCreateBranch}
                disabled={loading}
                className="rounded-md bg-indigo-600 px-3 py-2 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'در حال ایجاد...' : 'ایجاد شاخه'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {openEdit && editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">ویرایش عضو</h3>
              <button onClick={() => setOpenEdit(false)} className="rounded-md border px-2 py-1 text-sm">بستن</button>
            </div>
            <div className="space-y-4">
              {/* نام، نام خانوادگی و نام پدر */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">نام <span className="text-red-500">*</span></label>
                  <input 
                    value={form.name} 
                    onChange={(e) => setForm({ ...form, name: e.target.value })} 
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                    placeholder="نام" 
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">نام خانوادگی</label>
                  <input 
                    value={form.last_name || ''} 
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })} 
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                    placeholder="نام خانوادگی" 
                  />
                </div>
                <div className="father-dropdown relative">
                  <label className="mb-1 block text-sm font-medium text-gray-700">پدر</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowFatherDropdown(!showFatherDropdown)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      {selectedFather || 'انتخاب پدر'}
                    </button>
                    {showFatherDropdown && (
                      <div className="absolute top-full z-10 mt-1 w-full rounded-lg border border-gray-300 bg-white shadow-lg">
                        <div className="p-2">
                          <input
                            type="text"
                            value={fatherSearch}
                            onChange={(e) => setFatherSearch(e.target.value)}
                            placeholder="جستجوی پدر..."
                            className="w-full rounded border border-gray-200 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="max-h-48 overflow-y-auto">
                          {filteredFathers.length === 0 ? (
                            <div className="px-3 py-2 text-sm text-gray-500">پدری یافت نشد</div>
                          ) : (
                            filteredFathers.map((person) => (
                              <button
                                key={person.id}
                                type="button"
                                onClick={() => {
                                  setForm({ ...form, father_id: person.id });
                                  setSelectedFather(`${person.name} ${person.last_name || ''}`.trim());
                                  setShowFatherDropdown(false);
                                  setFatherSearch('');
                                }}
                                className="w-full px-3 py-2 text-right text-sm hover:bg-gray-100"
                              >
                                {person.name} {person.last_name || ''}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* شاخه خانوادگی و شغل */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-sm font-medium text-gray-700">شاخه خانوادگی</label>
                    <button
                      type="button"
                      onClick={() => setShowCreateBranch(true)}
                      className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                    >
                      + ایجاد شاخه جدید
                    </button>
                  </div>
                  <select 
                    value={form.family_branch_id || ''} 
                    onChange={(e) => setForm({ ...form, family_branch_id: e.target.value ? Number(e.target.value) : undefined })} 
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="">انتخاب شاخه خانوادگی</option>
                    {familyBranches
                      .filter(branch => branch.is_active)
                      .map((branch) => (
                        <option key={branch.id} value={branch.id}>
                          {branch.name}
                          {branch.generation_level && ` (نسل ${branch.generation_level})`}
                        </option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">شغل</label>
                  <input 
                    value={form.job || ''} 
                    onChange={(e) => setForm({ ...form, job: e.target.value })} 
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                    placeholder="شغل" 
                  />
                </div>
              </div>

              {/* کشور و شهر */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="country-dropdown relative">
                  <label className="mb-1 block text-sm font-medium text-gray-700">کشور</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      {selectedCountry || 'انتخاب کشور'}
                    </button>
                    {showCountryDropdown && (
                      <div className="absolute top-full z-10 mt-1 w-full rounded-lg border border-gray-300 bg-white shadow-lg">
                        <div className="p-2">
                          <input
                            type="text"
                            value={countrySearch}
                            onChange={(e) => setCountrySearch(e.target.value)}
                            placeholder="جستجوی کشور..."
                            className="w-full rounded border border-gray-200 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="max-h-48 overflow-y-auto">
                          {filteredCountries.length === 0 ? (
                            <div className="px-3 py-2 text-sm text-gray-500">کشوری یافت نشد</div>
                          ) : (
                            filteredCountries.map((country, index) => {
                              const countryName = typeof country === 'string' ? country : country.country;
                              return (
                                <button
                                  key={index}
                                  type="button"
                                  onClick={() => {
                                    setForm({ ...form, country: countryName, city: undefined });
                                    setSelectedCountry(countryName);
                                    setSelectedCity('');
                                    setShowCountryDropdown(false);
                                    setCountrySearch('');
                                    setCitySearch('');
                                    loadCities(countryName);
                                  }}
                                  className="w-full px-3 py-2 text-right text-sm hover:bg-gray-100"
                                >
                                  {countryName}
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="city-dropdown relative">
                  <label className="mb-1 block text-sm font-medium text-gray-700">شهر</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowCityDropdown(!showCityDropdown)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      disabled={!form.country}
                    >
                      {selectedCity || 'انتخاب شهر'}
                    </button>
                    {showCityDropdown && form.country && (
                      <div className="absolute top-full z-10 mt-1 w-full rounded-lg border border-gray-300 bg-white shadow-lg">
                        <div className="p-2">
                          <input
                            type="text"
                            value={citySearch}
                            onChange={(e) => setCitySearch(e.target.value)}
                            placeholder="جستجوی شهر..."
                            className="w-full rounded border border-gray-200 px-2 py-1 text-sm focus:border-indigo-500 focus:outline-none"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                        </div>
                        <div className="max-h-48 overflow-y-auto">
                          {filteredCities.length === 0 ? (
                            <div className="px-3 py-2 text-sm text-gray-500">شهری یافت نشد</div>
                          ) : (
                            filteredCities.map((city, index) => (
                              <button
                                key={index}
                                type="button"
                                onClick={() => {
                                  setForm({ ...form, city: city });
                                  setSelectedCity(city);
                                  setShowCityDropdown(false);
                                  setCitySearch('');
                                }}
                                className="w-full px-3 py-2 text-right text-sm hover:bg-gray-100"
                              >
                                {city}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* محل سکونت فعلی */}
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">محل سکونت فعلی</label>
                <input 
                  value={form.current_location || ''} 
                  onChange={(e) => setForm({ ...form, current_location: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="محل سکونت فعلی" 
                />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button onClick={() => setOpenEdit(false)} className="rounded-md border px-3 py-2 text-sm">انصراف</button>
              <button
                onClick={handleUpdateMember}
                disabled={loading}
                className="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? 'در حال ذخیره...' : 'ذخیره تغییرات'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



"use client";

import { useEffect, useState } from 'react';

type FamilyBranch = {
  id: number;
  name: string;
  description?: string;
  generation_level?: number;
  branch_color?: string;
  is_active: boolean;
  root_person_id?: number;
  parent_branch_id?: number;
  middle_admin_user_id?: number;
  branch_head_id?: number;
  members_count?: number;
  middleAdminUser?: {
    id: number;
    name: string;
    email: string;
  };
  branchHead?: {
    id: number;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
};

export default function AdminFamilyBranchesPage() {
  const [branches, setBranches] = useState<FamilyBranch[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [search, setSearch] = useState('');
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editingBranch, setEditingBranch] = useState<FamilyBranch | null>(null);
  const [form, setForm] = useState<{
    name: string;
    description?: string;
    generation_level?: number;
    branch_color?: string;
    is_active: boolean;
    branch_head_id?: number;
  }>({ 
    name: '', 
    description: '', 
    generation_level: undefined, 
    branch_color: '#6366f1', 
    is_active: true,
    branch_head_id: undefined
  });
  const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

  async function load() {
    setLoading(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch(`${apiBase}/family-branches`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!res.ok) throw new Error('خطا در بارگیری شاخه‌های خانوادگی');
      const data = await res.json();
      setBranches(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setSnack({ type: 'error', message: e.message || 'خطا در بارگیری شاخه‌های خانوادگی' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  async function loadUsers() {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      const res = await fetch(`${apiBase}/admin/users`, {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (!res.ok) throw new Error('خطا در بارگیری کاربران');
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (e: any) {
      console.error('Error loading users:', e);
    }
  }

  async function handleCreate() {
    if (!form.name?.trim()) {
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
        body: JSON.stringify(form),
      });
      
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'خطا در ایجاد شاخه');
      
      setSnack({ type: 'success', message: 'شاخه با موفقیت ایجاد شد' });
      setTimeout(() => setSnack(null), 3000);
      
      // Reset form and close modal
      setForm({ 
        name: '', 
        description: '', 
        generation_level: undefined, 
        branch_color: '#6366f1', 
        is_active: true,
        branch_head_id: undefined
      });
      setOpenAdd(false);
      
      // Reload data
      await load();
      
    } catch (error: any) {
      console.error('Error creating branch:', error);
      setSnack({ type: 'error', message: error.message || 'خطا در ایجاد شاخه' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate() {
    if (!editingBranch || !form.name?.trim()) {
      setSnack({ type: 'error', message: 'نام شاخه الزامی است' });
      setTimeout(() => setSnack(null), 3000);
      return;
    }

    try {
      setLoading(true);
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      
      const res = await fetch(`${apiBase}/family-branches/${editingBranch.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(form),
      });
      
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'خطا در ویرایش شاخه');
      
      setSnack({ type: 'success', message: 'شاخه با موفقیت ویرایش شد' });
      setTimeout(() => setSnack(null), 3000);
      
      // Reset form and close modal
      setForm({ 
        name: '', 
        description: '', 
        generation_level: undefined, 
        branch_color: '#6366f1', 
        is_active: true,
        branch_head_id: undefined
      });
      setOpenEdit(false);
      setEditingBranch(null);
      
      // Reload data
      await load();
      
    } catch (error: any) {
      console.error('Error updating branch:', error);
      setSnack({ type: 'error', message: error.message || 'خطا در ویرایش شاخه' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(branchId: number) {
    if (!confirm('آیا از حذف این شاخه اطمینان دارید؟')) {
      return;
    }

    try {
      setLoading(true);
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      
      const res = await fetch(`${apiBase}/family-branches/${branchId}`, {
        method: 'DELETE',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.message || 'خطا در حذف شاخه');
      }
      
      setSnack({ type: 'success', message: 'شاخه با موفقیت حذف شد' });
      setTimeout(() => setSnack(null), 3000);
      
      // Reload data
      await load();
      
    } catch (error: any) {
      console.error('Error deleting branch:', error);
      setSnack({ type: 'error', message: error.message || 'خطا در حذف شاخه' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(branch: FamilyBranch) {
    setEditingBranch(branch);
    setForm({
      name: branch.name,
      description: branch.description || '',
      generation_level: branch.generation_level,
      branch_color: branch.branch_color || '#6366f1',
      is_active: branch.is_active,
      branch_head_id: branch.branch_head_id
    });
    setOpenEdit(true);
  }

  useEffect(() => { 
    load();
    loadUsers();
  }, []);

  const filtered = branches.filter((b) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return b.name.toLowerCase().includes(q) || 
           (b.description && b.description.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">شاخه‌های خانوادگی</h1>
        <p className="text-emerald-100">مدیریت و مرور شاخه‌های خانوادگی</p>
      </div>

      <div className="rounded-xl border bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-80">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="جستجو بر اساس نام یا توضیحات..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
            />
            <svg className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setOpenAdd(true)} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700">
              افزودن شاخه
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
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">شاخه</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">توضیحات</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">سطح نسل</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">رنگ</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">وضعیت</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">سر شاخه</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">تعداد اعضا</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">تاریخ ایجاد</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-gray-500">در حال بارگیری...</td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-gray-500">شاخه‌ای یافت نشد</td>
                </tr>
              ) : (
                filtered.map((branch) => (
                  <tr key={branch.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                          style={{ backgroundColor: branch.branch_color || '#6366f1' }}
                        >
                          {branch.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">{branch.name}</div>
                          <div className="text-xs text-gray-500">ID: {branch.id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs">
                      <div className="truncate">{branch.description || '—'}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {branch.generation_level ? `نسل ${branch.generation_level}` : '—'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-6 h-6 rounded-full border border-gray-300"
                          style={{ backgroundColor: branch.branch_color || '#6366f1' }}
                        ></div>
                        <span className="text-xs text-gray-500 font-mono">
                          {branch.branch_color || '#6366f1'}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                        branch.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {branch.is_active ? 'فعال' : 'غیرفعال'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {branch.branchHead ? (
                        <div>
                          <div className="font-medium">{branch.branchHead.name}</div>
                          <div className="text-xs text-gray-500">{branch.branchHead.email}</div>
                        </div>
                      ) : (
                        <span className="text-gray-400">تعیین نشده</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {branch.members_count || 0} عضو
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-500">
                      {new Date(branch.createdAt).toLocaleDateString('fa-IR')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <button 
                          onClick={() => handleEdit(branch)}
                          className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-lg transition-colors"
                          title="ویرایش"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button 
                          onClick={() => handleDelete(branch.id)}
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

      {/* Add Branch Modal */}
      {openAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">افزودن شاخه خانوادگی</h3>
              <button onClick={() => setOpenAdd(false)} className="rounded-md border px-2 py-1 text-sm">بستن</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">نام شاخه <span className="text-red-500">*</span></label>
                <input 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="نام شاخه خانوادگی" 
                  required
                />
              </div>
              
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">توضیحات</label>
                <textarea 
                  value={form.description || ''} 
                  onChange={(e) => setForm({ ...form, description: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="توضیحات شاخه خانوادگی"
                  rows={3}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">سطح نسل</label>
                <input 
                  type="number"
                  value={form.generation_level || ''} 
                  onChange={(e) => setForm({ ...form, generation_level: e.target.value ? Number(e.target.value) : undefined })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="سطح نسل (اختیاری)"
                  min="1"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">رنگ شاخه</label>
                <input 
                  type="color"
                  value={form.branch_color || '#6366f1'} 
                  onChange={(e) => setForm({ ...form, branch_color: e.target.value })} 
                  className="w-full h-10 rounded-lg border border-gray-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                />
              </div>

              <div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">سر شاخه</label>
                <select 
                  value={form.branch_head_id || ''} 
                  onChange={(e) => setForm({ ...form, branch_head_id: e.target.value ? Number(e.target.value) : undefined })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">انتخاب سر شاخه</option>
                  {users.filter(user => user.role === 'branch_manager').map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="is_active" className="mr-2 block text-sm text-gray-900">
                  شاخه فعال است
                </label>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button onClick={() => setOpenAdd(false)} className="rounded-md border px-3 py-2 text-sm">انصراف</button>
              <button
                onClick={handleCreate}
                disabled={loading}
                className="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? 'در حال ایجاد...' : 'ایجاد شاخه'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Branch Modal */}
      {openEdit && editingBranch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">ویرایش شاخه خانوادگی</h3>
              <button onClick={() => setOpenEdit(false)} className="rounded-md border px-2 py-1 text-sm">بستن</button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">نام شاخه <span className="text-red-500">*</span></label>
                <input 
                  value={form.name} 
                  onChange={(e) => setForm({ ...form, name: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="نام شاخه خانوادگی" 
                  required
                />
              </div>
              
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">توضیحات</label>
                <textarea 
                  value={form.description || ''} 
                  onChange={(e) => setForm({ ...form, description: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="توضیحات شاخه خانوادگی"
                  rows={3}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">سطح نسل</label>
                <input 
                  type="number"
                  value={form.generation_level || ''} 
                  onChange={(e) => setForm({ ...form, generation_level: e.target.value ? Number(e.target.value) : undefined })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="سطح نسل (اختیاری)"
                  min="1"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">رنگ شاخه</label>
                <input 
                  type="color"
                  value={form.branch_color || '#6366f1'} 
                  onChange={(e) => setForm({ ...form, branch_color: e.target.value })} 
                  className="w-full h-10 rounded-lg border border-gray-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                />
              </div>

              <div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">سر شاخه</label>
                <select 
                  value={form.branch_head_id || ''} 
                  onChange={(e) => setForm({ ...form, branch_head_id: e.target.value ? Number(e.target.value) : undefined })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">انتخاب سر شاخه</option>
                  {users.filter(user => user.role === 'branch_manager').map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="edit_is_active"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="edit_is_active" className="mr-2 block text-sm text-gray-900">
                  شاخه فعال است
                </label>
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button onClick={() => setOpenEdit(false)} className="rounded-md border px-3 py-2 text-sm">انصراف</button>
              <button
                onClick={handleUpdate}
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

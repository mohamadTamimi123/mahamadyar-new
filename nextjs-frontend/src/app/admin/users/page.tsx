"use client";

import { useEffect, useState } from 'react';

type User = { 
  id: number; 
  email: string; 
  name: string; 
  last_name?: string;
  father_name?: string;
  role: string; 
  createdAt: string;
  updatedAt: string;
  phone?: string;
  country?: string;
  city?: string;
  people?: {
    id: number;
    name: string;
    last_name?: string;
  };
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [snack, setSnack] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [openAdd, setOpenAdd] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [form, setForm] = useState<{
    name: string;
    last_name?: string;
    father_name?: string;
    email: string;
    phone?: string;
    role: string;
    country?: string;
    city?: string;
    password?: string;
  }>({
    name: '',
    last_name: '',
    father_name: '',
    email: '',
    phone: '',
    role: 'user',
    country: '',
    city: '',
    password: ''
  });
  const apiBase = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

  async function loadUsers() {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('لطفاً ابتدا وارد شوید');
      }
      
      const res = await fetch(`${apiBase}/admin/users`, { 
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!res.ok) {
        if (res.status === 401) {
          throw new Error('احراز هویت ناموفق - لطفاً مجدداً وارد شوید');
        }
        throw new Error('خطا در بارگیری کاربران');
      }
      
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (e: any) {
      setSnack({ type: 'error', message: e.message || 'خطا در بارگیری کاربران' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!form.name?.trim() || !form.email?.trim()) {
      setSnack({ type: 'error', message: 'نام و ایمیل الزامی است' });
      setTimeout(() => setSnack(null), 3000);
      return;
    }

    if (!form.password?.trim()) {
      setSnack({ type: 'error', message: 'رمز عبور الزامی است' });
      setTimeout(() => setSnack(null), 3000);
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('لطفاً ابتدا وارد شوید');
      }
      
      const res = await fetch(`${apiBase}/admin/users`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      });
      
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'خطا در ایجاد کاربر');
      
      setSnack({ type: 'success', message: 'کاربر با موفقیت ایجاد شد' });
      setTimeout(() => setSnack(null), 3000);
      
      // Reset form and close modal
      setForm({
        name: '',
        last_name: '',
        father_name: '',
        email: '',
        phone: '',
        role: 'user',
        country: '',
        city: '',
        password: ''
      });
      setOpenAdd(false);
      
      // Reload data
      await loadUsers();
      
    } catch (error: any) {
      console.error('Error creating user:', error);
      setSnack({ type: 'error', message: error.message || 'خطا در ایجاد کاربر' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdate() {
    if (!editingUser || !form.name?.trim() || !form.email?.trim()) {
      setSnack({ type: 'error', message: 'نام و ایمیل الزامی است' });
      setTimeout(() => setSnack(null), 3000);
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('لطفاً ابتدا وارد شوید');
      }
      
      const updateData = { ...form };
      // Remove password if empty
      if (!updateData.password?.trim()) {
        delete updateData.password;
      }
      
      const res = await fetch(`${apiBase}/admin/users/${editingUser.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });
      
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || 'خطا در ویرایش کاربر');
      
      setSnack({ type: 'success', message: 'کاربر با موفقیت ویرایش شد' });
      setTimeout(() => setSnack(null), 3000);
      
      // Reset form and close modal
      setForm({
        name: '',
        last_name: '',
        father_name: '',
        email: '',
        phone: '',
        role: 'user',
        country: '',
        city: '',
        password: ''
      });
      setOpenEdit(false);
      setEditingUser(null);
      
      // Reload data
      await loadUsers();
      
    } catch (error: any) {
      console.error('Error updating user:', error);
      setSnack({ type: 'error', message: error.message || 'خطا در ویرایش کاربر' });
      setTimeout(() => setSnack(null), 3000);
    } finally {
      setLoading(false);
    }
  }

  function handleEdit(user: User) {
    setEditingUser(user);
    setForm({
      name: user.name,
      last_name: user.last_name || '',
      father_name: user.father_name || '',
      email: user.email,
      phone: user.phone || '',
      role: user.role,
      country: user.country || '',
      city: user.city || '',
      password: '' // Don't pre-fill password
    });
    setOpenEdit(true);
  }

  async function deleteUser(userId: number) {
    if (!confirm('آیا مطمئن هستید که می‌خواهید این کاربر را حذف کنید؟')) return;
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('لطفاً ابتدا وارد شوید');
      }
      
      const res = await fetch(`${apiBase}/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('خطا در حذف کاربر');
      setSnack({ type: 'success', message: 'کاربر حذف شد' });
      setTimeout(() => setSnack(null), 3000);
      loadUsers();
    } catch (e: any) {
      setSnack({ type: 'error', message: e.message || 'خطا در حذف کاربر' });
      setTimeout(() => setSnack(null), 3000);
    }
  }

  useEffect(() => { loadUsers(); }, []);

  const filteredUsers = users.filter(user => {
    const matchesSearch = !searchTerm || 
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-800';
      case 'branch_manager': return 'bg-blue-100 text-blue-800';
      case 'user': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'مدیر';
      case 'branch_manager': return 'مدیر شاخه';
      case 'user': return 'کاربر';
      default: return role;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">مدیریت کاربران</h1>
        <p className="text-indigo-100">مدیریت و کنترل دسترسی کاربران سیستم</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">کل کاربران</p>
              <p className="text-2xl font-bold text-gray-900">{users.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">کاربران فعال</p>
              <p className="text-2xl font-bold text-green-600">{users.length}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">مدیران</p>
              <p className="text-2xl font-bold text-purple-600">{users.filter(u => u.role === 'admin').length}</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">کاربران عادی</p>
              <p className="text-2xl font-bold text-gray-600">{users.filter(u => u.role === 'user').length}</p>
            </div>
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="bg-white rounded-xl p-4 shadow-sm border">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder="جستجو در کاربران..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <svg className="absolute left-3 top-2.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">همه نقش‌ها</option>
              <option value="admin">مدیر</option>
              <option value="branch_manager">مدیر شاخه</option>
              <option value="user">کاربر</option>
            </select>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setOpenAdd(true)}
              className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              افزودن کاربر
            </button>
            <button
              onClick={loadUsers}
              disabled={loading}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
            >
              <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              بازخوانی
            </button>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">کاربر</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">نقش</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">مکان</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">تلفن</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">تاریخ عضویت</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">اقدامات</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex items-center justify-center gap-2">
                      <svg className="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      در حال بارگیری...
                    </div>
                  </td>
                </tr>
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    {searchTerm || roleFilter !== 'all' ? 'هیچ کاربری با این فیلتر یافت نشد' : 'هیچ کاربری یافت نشد'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                          <span className="text-indigo-600 font-medium text-sm">
                            {user.name[0].toUpperCase()}
                          </span>
                        </div>
                        <div className="mr-3">
                          <div className="text-sm font-medium text-gray-900">
                            {user.name}
                          </div>
                          <div className="text-sm text-gray-500 ltr:font-mono">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadgeColor(user.role)}`}>
                        {getRoleLabel(user.role)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.city && user.country 
                        ? `${user.city}, ${user.country}` 
                        : user.country || 'نامشخص'
                      }
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.phone || '—'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.createdAt).toLocaleString('fa-IR')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-md text-xs font-medium hover:bg-indigo-200"
                        >
                          ویرایش
                        </button>
                        <button
                          onClick={() => deleteUser(user.id)}
                          className="px-3 py-1 bg-red-100 text-red-700 rounded-md text-xs font-medium hover:bg-red-200"
                        >
                          حذف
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

      {/* Snackbar */}
      {snack && (
        <div className="fixed right-4 top-20 z-50">
          <div className={`rounded-lg border px-4 py-3 text-sm shadow-lg ${
            snack.type === 'error' 
              ? 'border-red-200 bg-red-50 text-red-700' 
              : 'border-green-200 bg-green-50 text-green-700'
          }`}>
            {snack.message}
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {openAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">افزودن کاربر جدید</h3>
              <button onClick={() => setOpenAdd(false)} className="rounded-md border px-2 py-1 text-sm">بستن</button>
            </div>
            <div className="space-y-4">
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

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">نام پدر</label>
                <input 
                  value={form.father_name || ''} 
                  onChange={(e) => setForm({ ...form, father_name: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="نام پدر"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">ایمیل <span className="text-red-500">*</span></label>
                <input 
                  type="email"
                  value={form.email} 
                  onChange={(e) => setForm({ ...form, email: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="ایمیل" 
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">تلفن</label>
                <input 
                  value={form.phone || ''} 
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="شماره تلفن"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">نقش <span className="text-red-500">*</span></label>
                <select 
                  value={form.role} 
                  onChange={(e) => setForm({ ...form, role: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="user">کاربر</option>
                  <option value="branch_manager">مدیر شاخه</option>
                  <option value="admin">مدیر</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">کشور</label>
                <input 
                  value={form.country || ''} 
                  onChange={(e) => setForm({ ...form, country: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="کشور"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">شهر</label>
                <input 
                  value={form.city || ''} 
                  onChange={(e) => setForm({ ...form, city: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="شهر"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">رمز عبور <span className="text-red-500">*</span></label>
                <input 
                  type="password"
                  value={form.password || ''} 
                  onChange={(e) => setForm({ ...form, password: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="رمز عبور" 
                  required
                />
              </div>
            </div>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button onClick={() => setOpenAdd(false)} className="rounded-md border px-3 py-2 text-sm">انصراف</button>
              <button
                onClick={handleCreate}
                disabled={loading}
                className="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {loading ? 'در حال ایجاد...' : 'ایجاد کاربر'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {openEdit && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">ویرایش کاربر</h3>
              <button onClick={() => setOpenEdit(false)} className="rounded-md border px-2 py-1 text-sm">بستن</button>
            </div>
            <div className="space-y-4">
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

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">نام پدر</label>
                <input 
                  value={form.father_name || ''} 
                  onChange={(e) => setForm({ ...form, father_name: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="نام پدر"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">ایمیل <span className="text-red-500">*</span></label>
                <input 
                  type="email"
                  value={form.email} 
                  onChange={(e) => setForm({ ...form, email: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="ایمیل" 
                  required
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">تلفن</label>
                <input 
                  value={form.phone || ''} 
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="شماره تلفن"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">نقش <span className="text-red-500">*</span></label>
                <select 
                  value={form.role} 
                  onChange={(e) => setForm({ ...form, role: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="user">کاربر</option>
                  <option value="branch_manager">مدیر شاخه</option>
                  <option value="admin">مدیر</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">کشور</label>
                <input 
                  value={form.country || ''} 
                  onChange={(e) => setForm({ ...form, country: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="کشور"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">شهر</label>
                <input 
                  value={form.city || ''} 
                  onChange={(e) => setForm({ ...form, city: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="شهر"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">رمز عبور جدید</label>
                <input 
                  type="password"
                  value={form.password || ''} 
                  onChange={(e) => setForm({ ...form, password: e.target.value })} 
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" 
                  placeholder="رمز عبور جدید (اختیاری)"
                />
                <p className="text-xs text-gray-500 mt-1">در صورت خالی بودن، رمز عبور تغییر نخواهد کرد</p>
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

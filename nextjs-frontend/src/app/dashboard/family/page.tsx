"use client";

import { useState, useEffect } from 'react';

const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://72.60.81.203:5000';

interface FamilyMember {
  id: number;
  name: string;
  last_name?: string;
  father?: { name: string };
  spouse?: { name: string };
  children?: FamilyMember[];
  phone?: string;
  email?: string;
  job?: string;
  country?: string;
  city?: string;
  birth_date?: string;
  profile_completed: boolean;
}

export default function FamilyPage() {
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [newMember, setNewMember] = useState({
    name: '',
    last_name: '',
    father_id: null as number | null,
    job: '',
    country: '',
    city: ''
  });

  useEffect(() => {
    loadFamilyMembers();
  }, []);

  const loadFamilyMembers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      const userStr = localStorage.getItem('app_user');
      
      if (!token || !userStr) {
        throw new Error('کاربر وارد نشده است');
      }
      
      const user = JSON.parse(userStr);
      setCurrentUser(user);
      
      const response = await fetch(`${apiBase}/people/user/${user.id}/family`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('خطا در بارگیری اعضای خانواده');
      }
      
      const data = await response.json();
      setFamilyMembers(data);
    } catch (err: any) {
      console.error('Error loading family members:', err);
      setError(err.message || 'خطا در بارگیری اعضای خانواده');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMember.name.trim()) {
      setError('نام الزامی است');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${apiBase}/people`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newMember)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'خطا در افزودن عضو جدید');
      }
      
      // Reset form and reload data
      setNewMember({
        name: '',
        last_name: '',
        father_id: null,
        job: '',
        country: '',
        city: ''
      });
      setShowAddForm(false);
      await loadFamilyMembers();
      
    } catch (err: any) {
      console.error('Error adding member:', err);
      setError(err.message || 'خطا در افزودن عضو جدید');
    } finally {
      setLoading(false);
    }
  };

  const getRelationship = (member: FamilyMember, currentUser: any): string => {
    // Get current user's people record to determine relationships
    const currentUserPeople = familyMembers.find(m => m.id === currentUser?.people_id);
    
    if (!currentUserPeople) {
      return 'عضو خانواده';
    }
    
    // Check if this member is the current user
    if (member.id === currentUserPeople.id) {
      return 'خودم';
    }
    
    // Check if this member is the father of current user
    if (currentUserPeople.father && member.id === currentUserPeople.father.id) {
      return 'پدر';
    }
    
    // Check if this member is the spouse of current user
    if (currentUserPeople.spouse && member.id === currentUserPeople.spouse.id) {
      return 'همسر';
    }
    
    // Check if this member is a child of current user
    if (currentUserPeople.children && currentUserPeople.children.some(child => child.id === member.id)) {
      return 'فرزند';
    }
    
    // Check if this member is a sibling (same father)
    if (currentUserPeople.father && member.father && 
        currentUserPeople.father.id === member.father.id && 
        member.id !== currentUserPeople.id) {
      return 'خواهر/برادر';
    }
    
    // Check if this member is the mother (spouse of father)
    if (currentUserPeople.father && currentUserPeople.father.spouse && 
        member.id === currentUserPeople.father.spouse.id) {
      return 'مادر';
    }
    
    return 'عضو خانواده';
  };

  const getStatus = (member: FamilyMember): string => {
    return member.profile_completed ? 'فعال' : 'ناقص';
  };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">خانواده</h1>
        <p className="mt-1 text-sm text-gray-600">مدیریت اعضای خانواده و روابط خانوادگی</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6">
        <div className="rounded-xl border p-6 bg-white">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">اعضای خانواده</h2>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
            >
              {showAddForm ? 'انصراف' : 'افزودن عضو جدید'}
            </button>
          </div>

          {/* Add Member Form */}
          {showAddForm && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-md font-semibold mb-4">افزودن عضو جدید</h3>
              <form onSubmit={handleAddMember} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">نام *</label>
                  <input
                    type="text"
                    value={newMember.name}
                    onChange={(e) => setNewMember({...newMember, name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">نام خانوادگی</label>
                  <input
                    type="text"
                    value={newMember.last_name}
                    onChange={(e) => setNewMember({...newMember, last_name: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">شغل</label>
                  <input
                    type="text"
                    value={newMember.job}
                    onChange={(e) => setNewMember({...newMember, job: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">کشور</label>
                  <input
                    type="text"
                    value={newMember.country}
                    onChange={(e) => setNewMember({...newMember, country: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">شهر</label>
                  <input
                    type="text"
                    value={newMember.city}
                    onChange={(e) => setNewMember({...newMember, city: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                  >
                    {loading ? 'در حال افزودن...' : 'افزودن'}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          {/* Family Members Table */}
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto mb-4"></div>
              <p className="text-gray-600">در حال بارگیری...</p>
            </div>
          ) : familyMembers.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <p>هنوز عضوی اضافه نشده است</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-right py-3 px-4 font-medium text-gray-700">نام</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">نام خانوادگی</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">نام پدر</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">نسبت</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">شغل</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">محل سکونت</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">وضعیت</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {familyMembers.map((member) => (
                    <tr key={member.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-gray-900">{member.name}</td>
                      <td className="py-3 px-4 text-gray-600">{member.last_name || '-'}</td>
                      <td className="py-3 px-4 text-gray-600">{member.father?.name || '-'}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {getRelationship(member, currentUser)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{member.job || '-'}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {member.city && member.country ? `${member.city}, ${member.country}` : '-'}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          getStatus(member) === 'فعال' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {getStatus(member)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <button 
                            className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="ویرایش"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button 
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
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-xl border p-6 bg-white">
          <h2 className="text-lg font-semibold mb-4">درخت خانواده</h2>
          <div className="text-center py-8 text-gray-500">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
            </div>
            <p>درخت خانواده در حال ساخت است</p>
          </div>
        </div>
      </div>
    </div>
  );
}

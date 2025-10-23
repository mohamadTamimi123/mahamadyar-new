"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://72.60.81.203:5000';

interface FamilyMember {
  id: number;
  name: string;
  last_name?: string;
  registration_code?: string;
  father?: { id: number; name: string; last_name?: string; spouse?: { id: number; name: string; last_name?: string } };
  spouse?: { id: number; name: string; last_name?: string };
  children?: FamilyMember[];
  phone?: string;
  email?: string;
  job?: string;
  country?: string;
  city?: string;
  birth_date?: string;
  profile_completed: boolean;
  profile_photo?: string;
  family_branch?: {
    id: number;
    name: string;
    generation_level?: number;
    branch_color?: string;
  };
  user?: {
    id: number;
    email: string;
  };
}

interface FamilyBranch {
  id: number;
  name: string;
  description?: string;
  generation_level?: number;
  branch_color?: string;
  is_active: boolean;
  root_person_id?: number;
  parent_branch_id?: number;
}

export default function FamilyPage() {
  const router = useRouter();
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [allPeople, setAllPeople] = useState<FamilyMember[]>([]);
  const [familyBranches, setFamilyBranches] = useState<FamilyBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [countries, setCountries] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [countrySearch, setCountrySearch] = useState<string>('');
  const [citySearch, setCitySearch] = useState<string>('');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [fatherSearch, setFatherSearch] = useState<string>('');
  const [showFatherDropdown, setShowFatherDropdown] = useState(false);
  const [selectedFather, setSelectedFather] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedCity, setSelectedCity] = useState<string>('');
  const [showCreateBranch, setShowCreateBranch] = useState(false);
  const [newBranchForm, setNewBranchForm] = useState<{
    name: string;
    description?: string;
    generation_level?: number;
    branch_color?: string;
  }>({ name: '' });
  const [form, setForm] = useState<{ 
    name: string; 
    last_name?: string; 
    job?: string; 
    country?: string; 
    city?: string; 
    father_id?: number; 
    current_location?: string; 
    family_branch_id?: number 
  }>({ name: '' });

  useEffect(() => {
    loadFamilyMembers();
    loadCountries();
    loadAllPeople();
    loadFamilyBranches();
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      // Don't close if clicking inside dropdown containers
      if (!target.closest('.country-dropdown') && !target.closest('.city-dropdown') && !target.closest('.father-dropdown')) {
        setShowCountryDropdown(false);
        setShowCityDropdown(false);
        setShowFatherDropdown(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const loadAllPeople = async () => {
    try {
      const token = localStorage.getItem('token');
      console.log('Loading all people with token:', token ? 'exists' : 'missing');
      
      const response = await fetch(`${apiBase}/people`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('People API response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('All people loaded:', data.length, 'people');
        setAllPeople(data);
      } else {
        const errorText = await response.text();
        console.error('Failed to load people:', response.status, errorText);
      }
    } catch (error) {
      console.error('Error loading all people:', error);
    }
  };

  const loadCountries = async () => {
    try {
      const res = await fetch(`${apiBase}/countries/api-list`);
      if (res.ok) {
        const data = await res.json();
        setCountries(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error loading countries:', error);
      setCountries([]);
    }
  };

  const loadCities = async (countryName: string) => {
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
  };

  const loadFamilyBranches = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await fetch(`${apiBase}/family-branches`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setFamilyBranches(data);
      }
    } catch (err) {
      console.error('Error loading family branches:', err);
    }
  };

  const handleCreateBranch = async () => {
    if (!newBranchForm.name?.trim()) {
      setError('نام شاخه الزامی است');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      
      const response = await fetch(`${apiBase}/family-branches`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newBranchForm)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'خطا در ایجاد شاخه جدید');
      }
      
      const newBranch = await response.json();
      
      // Add new branch to the list
      setFamilyBranches([...familyBranches, newBranch]);
      
      // Select the new branch
      setForm({ ...form, family_branch_id: newBranch.id });
      
      // Reset form and close modal
      setNewBranchForm({ name: '' });
      setShowCreateBranch(false);
      
    } catch (err: any) {
      console.error('Error creating branch:', err);
      setError(err.message || 'خطا در ایجاد شاخه جدید');
    } finally {
      setLoading(false);
    }
  };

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
      
      const response = await fetch(`${apiBase}/people/user/${user.id}/family?with=family_branch`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('خطا در بارگیری اعضای خانواده');
      }
      
      const data = await response.json();


      console.log('Family members loaded:', data);
      setFamilyMembers(data);
    } catch (err: any) {
      console.error('Error loading family members:', err);
      setError(err.message || 'خطا در بارگیری اعضای خانواده');
    } finally {
      setLoading(false);
    }
  };

  const handleAddMember = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    
    if (!form.name?.trim()) {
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
        body: JSON.stringify(form)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'خطا در افزودن عضو جدید');
      }
      
      // Reset form and reload data
      setForm({ name: '' });
      setSelectedCountry('');
      setSelectedCity('');
      setSelectedFather('');
      setOpenAdd(false);
      await loadFamilyMembers();
      await loadAllPeople();
      
    } catch (err: any) {
      console.error('Error adding member:', err);
      setError(err.message || 'خطا در افزودن عضو جدید');
    } finally {
      setLoading(false);
    }
  };

  // Filter functions
  const filteredCountries = countries.filter(country => {
    const countryName = typeof country === 'string' ? country : country.country;
    return countryName.toLowerCase().includes(countrySearch.toLowerCase());
  });

  const filteredCities = cities.filter(city => 
    city.toLowerCase().includes(citySearch.toLowerCase())
  );

  const filteredFathers = allPeople.filter(person => 
    `${person.name} ${person.last_name || ''}`.toLowerCase().includes(fatherSearch.toLowerCase())
  );

  // Debug log
  console.log('All people:', allPeople.length, 'Filtered fathers:', filteredFathers.length, 'Search:', fatherSearch);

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
    <div className="min-h-screen bg-gray-50">
     

      <div className="p-6">

      {/* Error Message */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

        <div className="grid grid-cols-1 gap-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">اعضای خانواده</h2>
              <button 
                onClick={() => setOpenAdd(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium"
              >
                افزودن عضو جدید
              </button>
            </div>

          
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
                    <th className="text-right py-3 px-4 font-medium text-gray-700">عکس</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">نام</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">نام خانوادگی</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">نام پدر</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">تاریخ تولد</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">شغل</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">محل سکونت</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">شاخه خانوادگی</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">نسبت</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">کد ثبت‌نام</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">وضعیت</th>
                    <th className="text-right py-3 px-4 font-medium text-gray-700">عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {familyMembers.map((member) => (
                    <tr key={member.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4">
                        <button
                          onClick={() => router.push(`/dashboard/family/${member.id}`)}
                          className="hover:opacity-80 transition-opacity"
                        >
                          {member.profile_photo ? (
                            <img 
                              src={member.profile_photo} 
                              alt={`${member.name} ${member.last_name || ''}`}
                              className="w-12 h-12 rounded-2xl object-cover shadow-sm"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                                const nextElement = e.currentTarget.nextElementSibling as HTMLElement;
                                if (nextElement) {
                                  nextElement.style.display = 'flex';
                                }
                              }}
                            />
                          ) : null}
                          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center text-indigo-600 text-sm font-semibold shadow-sm ${member.profile_photo ? 'hidden' : 'flex'}`}>
                            {member.name?.charAt(0) || '?'}
                          </div>
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => router.push(`/dashboard/family/${member.id}`)}
                          className="text-gray-900 hover:text-indigo-600 font-medium transition-colors"
                        >
                          {member.name}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-gray-600">{member.last_name || '-'}</td>
                      <td className="py-3 px-4 text-gray-600">{member.father?.name || '-'}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {member.birth_date ? new Date(member.birth_date).toLocaleDateString('fa-IR') : '-'}
                      </td>
                      <td className="py-3 px-4 text-gray-600">{member.job || '-'}</td>
                      <td className="py-3 px-4 text-gray-600">
                        {member.city && member.country ? `${member.city}، ${member.country}` : (member.country || '-')}
                      </td>
                      <td className="py-3 px-4">
                        {member.family_branch ? (
                          <div className="flex items-center space-x-2">
                            {member.family_branch.branch_color && (
                              <div 
                                className="w-3 h-3 rounded-full" 
                                style={{ backgroundColor: member.family_branch.branch_color }}
                              ></div>
                            )}
                            <span className="text-sm text-gray-700">
                              {member.family_branch.name}
                              {member.family_branch.generation_level && ` (نسل ${member.family_branch.generation_level})`}
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                          {getRelationship(member, currentUser)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-600">
                        {member.user ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            ثبت‌نام شده
                          </span>
                        ) : (
                          <span className="font-mono text-sm text-gray-900">{member.registration_code || '-'}</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          getStatus(member) === 'فعال' 
                            ? 'bg-green-50 text-green-700' 
                            : 'bg-yellow-50 text-yellow-700'
                        }`}>
                          {getStatus(member)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                        
                            <button 
                              onClick={() => router.push(`/dashboard/complete-profile?id=${member.id}`)}
                              className="p-2 text-green-600 hover:text-green-900 hover:bg-green-50 rounded-lg transition-colors"
                              title="تکمیل پروفایل"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                            </button>
                     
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

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">درخت خانواده</h2>
            <div className="text-center py-12 text-gray-500">
              <div className="w-20 h-20 mx-auto mb-6 bg-gray-100 rounded-2xl flex items-center justify-center">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <p className="text-gray-600">درخت خانواده در حال ساخت است</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Member Modal */}
      {openAdd && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30 p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold">افزودن عضو جدید</h3>
              <button onClick={() => setOpenAdd(false)} className="rounded-md border px-2 py-1 text-sm">بستن</button>
            </div>

            <hr />
            <br />
            <form onSubmit={handleAddMember} className="space-y-4">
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
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log('Father dropdown clicked, current state:', showFatherDropdown);
                        setShowFatherDropdown(!showFatherDropdown);
                      }}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      {selectedFather || 'انتخاب پدر'}
                    </button>
                    {showFatherDropdown && (
                      <div className="absolute top-full z-[70] mt-1 w-full rounded-lg border border-gray-300 bg-white shadow-lg">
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
                                onClick={(e) => {
                                  e.stopPropagation();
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
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowCountryDropdown(!showCountryDropdown);
                      }}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    >
                      {selectedCountry || 'انتخاب کشور'}
                    </button>
                    {showCountryDropdown && (
                      <div className="absolute top-full z-[70] mt-1 w-full rounded-lg border border-gray-300 bg-white shadow-lg">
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
                                  onClick={(e) => {
                                    e.stopPropagation();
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
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowCityDropdown(!showCityDropdown);
                      }}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-right focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      disabled={!form.country}
                    >
                      {selectedCity || 'انتخاب شهر'}
                    </button>
                    {showCityDropdown && form.country && (
                      <div className="absolute top-full z-[70] mt-1 w-full rounded-lg border border-gray-300 bg-white shadow-lg">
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
                                onClick={(e) => {
                                  e.stopPropagation();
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

             
            </form>
            <div className="mt-5 flex items-center justify-end gap-2">
              <button onClick={() => setOpenAdd(false)} className="rounded-md border px-3 py-2 text-sm">انصراف</button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'در حال ذخیره...' : 'ذخیره'}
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
    </div>
  );
}
